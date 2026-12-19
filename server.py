#!/usr/bin/env python3
"""Two separate HTTP listeners. Designed for one trusted demonstration laptop."""
import argparse, ipaddress, json, mimetypes, re, secrets, threading, time, webbrowser
from http.client import HTTPConnection, HTTPException
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import knowledge, semantic, concierge, hotel_news
from desk import Desk, safe_text

STATIC = Path(__file__).resolve().parent / 'static'
GUEST = {'index.html','app.js','style.css','hankou.png','mark.svg'}
STAFF = {'desk.html','desk.js','desk.css','mark.svg'}
desk = Desk()
bulletins = hotel_news.open_news()
GUEST.update({'journal.js','journal.css','bistro.png','morning.png','dinner-bread.jpg','dinner-table.jpg','dinner-dessert.jpg'})
STAFF.update({'editor.js','editor.css'})
LANGS = ('zh','en')


def guest(path, data, token):
    lang = data.get('lang','zh')
    if lang not in LANGS:
        raise ValueError('bad_language')
    ids = {t['id'] for t in knowledge.TOPICS}
    if path in ('/api/ask','/api/preview'):
        word = safe_text(data.get('text'))
        prev = data.get('previous')
        if not isinstance(prev,str) or prev not in ids:
            prev = ''
        selected = data.get('intent','')
        if not isinstance(selected,str) or (selected and selected not in ids):
            raise ValueError('bad_topic')
        topics,context,timed=concierge.resolve(word,prev,data.get('context'),selected)
        eligible=semantic.eligible(word) and not {'privacy','desk'}.intersection(topics)
        result={k:concierge.local(topics,k,timed,concierge.direction(word)) for k in LANGS}
        result.update(route='local',context=context if eligible else {})
        if path=='/api/preview':
            result['show']=eligible and (bool(timed) or len(topics)>1)
            return result
        if data.get('ai') is True:
            if not eligible:
                result['reason']='desk' if 'desk' in topics else 'private'
                return result
            reply,reason=semantic.generate(word,prev,timed=bool(timed),topics=topics)
            if reply:
                if timed:
                    reply=concierge.add_timing(reply,timed,topics,result)
                return dict(reply,route='ai',model=semantic.MODEL,context=context)
            # Never discard an available, verified local answer on upstream failure.
            result.update(route='fallback',reason=reason)
        return result
    if not re.fullmatch('[a-f0-9]{48}',token):
        raise ValueError('session')
    if path == '/api/create':
        topic = data.get('topic','general')
        if not isinstance(topic,str) or topic not in ids:
            topic='general'
        return {'ticket':desk.create(token,lang,topic)}
    if path == '/api/message':
        return {'ticket':desk.guest(token,data.get('text'))}
    if path == '/api/cancel':
        return {'ticket':desk.cancel(token)}
    raise ValueError('path')


class Server(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    def __init__(self, address, staff=False, queue_port=None):
        self.queue_port=queue_port
        self.staff=staff
        self.cleanup=0
        super().__init__(address, Handler)

    def service_actions(self):
        if not self.staff and time.monotonic()>self.cleanup:
            desk.list()
            self.cleanup=time.monotonic()+60

    def handle_error(self, request, client_address):
        # No request text, personal data or client addresses in logs.
        return


class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(15)

    def log_message(self,*a):
        pass

    def respond(self,content,status=200,mime='application/json'):
        if not isinstance(content,bytes):
            content=json.dumps(content,ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header('Content-Type',mime + ('; charset=utf-8' if not mime.startswith('image/') else ''))
        self.send_header('Content-Length',str(len(content)))
        self.send_header('Cache-Control','no-store' if mime=='application/json' else 'no-cache')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
        self.end_headers()
        self.wfile.write(content)

    def trusted(self):
        host=self.headers.get('Host','')
        names={self.server.server_address[0]}
        if '127.0.0.1' in names:
            names.add('localhost')
        if host not in {f'{name}:{self.server.server_port}' for name in names}:
            return False
        if self.headers.get('Origin','http://'+host)!='http://'+host:
            return False
        if self.headers.get('Sec-Fetch-Site')=='cross-site' and self.path.startswith('/api/'):
            return False
        return True

    def shared_ticket(self, operation, data=None):
        """Use only guest-side ticket endpoints on the already-running local desk."""
        token=self.headers.get('X-Guest','')
        if not re.fullmatch('[a-f0-9]{48}',token):
            return self.respond({'error':'session'},400)
        paths={'ticket':(), 'create':('lang','topic'), 'message':('text',), 'cancel':()}
        if operation not in paths:
            return self.respond({'error':'path'},404)
        body=None
        if data is not None:
            body=json.dumps({k:data[k] for k in paths[operation] if k in data}).encode()
        conn=HTTPConnection('127.0.0.1',self.server.queue_port,timeout=3)
        try:
            conn.request('GET' if data is None else 'POST','/api/'+operation,body,
                         {'Content-Type':'application/json','X-Guest':token})
            reply=conn.getresponse()
            payload=json.loads(reply.read(512000))
            if not isinstance(payload,dict) or not set(payload).issubset({'ticket','error'}):
                raise ValueError('queue_protocol')
            self.respond(payload,reply.status)
        except (ValueError,OSError,HTTPException):
            self.respond({'error':'desk_unavailable'},503)
        finally:
            conn.close()

    def shared_staff(self,data=None):
        # Loopback-only companion for the existing in-memory desk during upgrades.
        conn=HTTPConnection('127.0.0.1',18342,timeout=4)
        try:
            body=None if data is None else json.dumps({k:data[k] for k in ('id','action','text') if k in data}).encode()
            conn.request('GET' if body is None else 'POST','/api/staff',body,{'Content-Type':'application/json'})
            response=conn.getresponse()
            self.respond(json.loads(response.read()),response.status)
        except (OSError,HTTPException,ValueError):
            self.respond({'error':'desk_unavailable'},503)
        finally:
            conn.close()

    def do_GET(self):
        if not self.trusted():
            return self.respond({'error':'origin'},403)
        file=self.path.split('?',1)[0][1:] or ('desk.html' if self.server.staff else 'index.html')
        if file in (STAFF if self.server.staff else GUEST) and (STATIC/file).is_file():
            return self.respond((STATIC/file).read_bytes(),mime=mimetypes.guess_type(file)[0])
        if file=='api/news':
            try:
                return self.respond(bulletins.read(staff=self.server.staff))
            except (OSError,ValueError):
                return self.respond({'error':'unavailable'},503)
        if self.server.staff:
            if file=='api/staff':
                if self.server.queue_port:
                    return self.shared_staff()
                return self.respond({'tickets':desk.list(),'topics':knowledge.TOPICS})
        elif file=='api/config':
            return self.respond({'token':secrets.token_hex(24),'topics':knowledge.TOPICS,
                                 'generation':True, 'version':'1.3', 'mode':semantic.mode() if self.server.server_address[0]=='127.0.0.1' else '','model':semantic.MODEL,'local':self.server.server_address[0]=='127.0.0.1'})
        elif file=='api/ticket':
            if self.server.queue_port:
                return self.shared_ticket('ticket')
            token=self.headers.get('X-Guest','')
            if re.fullmatch('[a-f0-9]{48}',token):
                return self.respond({'ticket':desk.get(token)})
        self.respond({'error':'missing'},404)

    def do_POST(self):
        if not self.trusted() or self.headers.get_content_type()!='application/json':
            return self.respond({'error':'origin'},403)
        try:
            size=int(self.headers.get('Content-Length','0'))
            if not 1<=size<=8192:
                raise ValueError('size')
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict):
                raise ValueError('request')
            if self.path=='/api/news':
                if not self.server.staff:
                    return self.respond({'error':'staff_only'},403)
                try:
                    return self.respond(bulletins.save(data))
                except ValueError as exc:
                    return self.respond({'error':str(exc)},409 if str(exc)=='conflict' else 400)
                except OSError:
                    return self.respond({'error':'unavailable'},503)
            if self.server.staff:
                if self.path!='/api/staff':
                    return self.respond({'error':'missing'},404)
                if self.server.queue_port:
                    return self.shared_staff(data)
                result={'ticket':desk.staff(data.get('id'),data.get('action'),data.get('text',''))}
            else:
                if data.get('ai') is True and self.server.server_address[0]!='127.0.0.1':
                    return self.respond({'error':'local_only'},403)
                if self.server.queue_port and self.path in ('/api/create','/api/message','/api/cancel'):
                    return self.shared_ticket(self.path[5:],data)
                result=guest(self.path,data,self.headers.get('X-Guest',''))
            self.respond(result)
        except (ValueError,TypeError,RecursionError) as e:
            code=str(e) if re.fullmatch('[a-z_]{1,30}',str(e)) else 'request'
            self.respond({'error':code},400)


def main():
    args=argparse.ArgumentParser()
    args.add_argument('--open',action='store_true')
    args.add_argument('--port',type=int,default=18352)
    args.add_argument('--join-local-desk',action='store_true',help='Join the existing v1.0 queue on this Mac')
    args.add_argument('--staff',type=int,default=18362)
    args.add_argument('--lan',help='Optional trusted demonstration network IPv4 address')
    opt=args.parse_args()
    host=opt.lan or '127.0.0.1'
    if not ipaddress.IPv4Address(host).is_private or host=='0.0.0.0':
        args.error('Use a local, private IP only')
    if opt.join_local_desk:
        if opt.port in (18332,18342) or opt.lan:
            args.error('Local upgrade requires a separate loopback port')
        servers=[Server(('127.0.0.1',opt.port),queue_port=18332)]
        if opt.staff != 18342:
            servers.append(Server(('127.0.0.1',opt.staff),True,queue_port=18342))
        print('沿用原前台队列 http://127.0.0.1:18342/',flush=True)
    else:
        servers=[Server(('127.0.0.1',opt.port)),Server(('127.0.0.1',opt.staff),True)]
    if host!='127.0.0.1':
        servers.append(Server((host,opt.port)))
    for srv in servers:
        threading.Thread(target=srv.serve_forever,daemon=True).start()
        addr='http://%s:%s/'%srv.server_address
        print('前台' if srv.staff else '住客',addr,flush=True)
        if opt.open and srv.server_address[0]=='127.0.0.1':
            webbrowser.open(addr)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        for srv in servers:
            srv.shutdown()
            srv.server_close()

if __name__=='__main__':
    main()
