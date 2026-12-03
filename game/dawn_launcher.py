"""새벽의 증언을 사용자의 별도 게임 창으로 여는 실행기."""
from __future__ import annotations
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import threading
import time
import tkinter as tk
from tkinter import messagebox
import urllib.request

ROOT = Path(__file__).resolve().parent
WEB = ROOT/'webengine'
RUNTIME = ROOT.parent/'runtime'
BG, CARD, INK, DIM, GOLD = '#151719','#232526','#eee9de','#b4b2aa','#c9aa75'

class Launcher:
    def __init__(self, root):
        self.root=root;self.server=None;self.port=None;self.mode=None;self.busy=False
        root.title('새벽의 증언');root.geometry('580x470');root.minsize(520,430);root.configure(bg=BG)
        panel=tk.Frame(root,bg=CARD,padx=26,pady=23);panel.pack(fill='both',expand=True,padx=18,pady=18)
        def label(text,size=10,color=INK,bold=False):
            return tk.Label(panel,text=text,font=('맑은 고딕',size,'bold' if bold else 'normal'),bg=CARD,fg=color,justify='left',anchor='w',wraplength=490)
        label('새벽의 증언',23,GOLD,True).pack(fill='x')
        label('대화하고, 각자 본 것을 나누고, 투표합니다.',11).pack(fill='x',pady=(4,15))
        label('AI와 하기: 이 컴퓨터의 ChatGPT 구독과 GPT-6 솔을 사용합니다.\n사람끼리 하기: 같은 네트워크에서 참가할 수 있고 AI는 사용하지 않습니다.',10,DIM).pack(fill='x')
        self.status=tk.StringVar(value='원하는 방법을 고르세요.')
        self.button(panel,'AI와 게임 열기',lambda:self.begin(False),True).pack(fill='x',pady=(20,5))
        self.button(panel,'같은 네트워크에서 사람끼리 하기',lambda:self.begin(True)).pack(fill='x',pady=5)
        self.button(panel,'열린 게임 다시 보기',self.open_again).pack(fill='x',pady=5)
        self.button(panel,'이 실행기로 켠 게임 서버 종료',self.stop).pack(fill='x',pady=5)
        tk.Label(panel,textvariable=self.status,font=('맑은 고딕',9),bg=CARD,fg=GOLD,justify='left',anchor='w',wraplength=490).pack(fill='x',pady=(12,0))

    def button(self,parent,text,command,main=False):
        return tk.Button(parent,text=text,command=command,bg=GOLD if main else '#383b3b',fg='#161616' if main else INK,
                         activebackground='#e0c38e',activeforeground='#161616',relief='flat',font=('맑은 고딕',10,'bold' if main else 'normal'),padx=10,pady=8)

    def begin(self,lan):
        if self.busy:return
        if self.server and self.server.poll() is None:
            if self.mode != ('lan' if lan else 'ai'):
                messagebox.showinfo('이미 실행 중', '이 실행기로 연 게임이 있습니다. 다른 방식으로 열려면 먼저 이 실행기의 게임 서버를 종료해 주세요.')
                return
            return self.open_again()
        self.busy=True;self.status.set('게임을 준비하고 있습니다…')
        threading.Thread(target=self._start,args=(lan,),daemon=True).start()

    def _start(self,lan):
        try:
            with socket.socket() as sock:
                sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
            env=os.environ.copy();env['PATH']=str(RUNTIME)+os.pathsep+env.get('PATH','');env['PYTHONDONTWRITEBYTECODE']='1';env['PYTHONIOENCODING']='utf-8'
            logdir=WEB/'logs';logdir.mkdir(exist_ok=True)
            log=(logdir/'launcher.log').open('a',encoding='utf-8')
            python=RUNTIME/'python.exe'
            args=[str(python),'-B','-X','utf8','-m','server.play','--game','../games/dawn-witness','--port',str(port),'--ai','off' if lan else 'on']
            if lan:args+=['--host','0.0.0.0']
            server=subprocess.Popen(args,cwd=WEB,env=env,stdin=subprocess.DEVNULL,stdout=log,stderr=subprocess.STDOUT,
                                    creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
            log.close();url=f'http://127.0.0.1:{port}/play'
            for _ in range(100):
                if server.poll() is not None:raise RuntimeError('게임 서버가 시작하지 못했습니다. logs/launcher.log를 확인해 주세요.')
                try:
                    with urllib.request.urlopen(f'http://127.0.0.1:{port}/api/files',timeout=.4) as f: data=json.load(f)
                    if data.get('project')=='dawn-witness':break
                except (OSError,ValueError):time.sleep(.2)
            else:
                server.terminate();raise RuntimeError('게임 서버가 제시간에 열리지 않았습니다.')
            self.server=server;self.port=port;self.mode='lan' if lan else 'ai'
            self.root.after(0,lambda:self._started(url,lan))
        except Exception as exc:self.root.after(0,lambda e=str(exc):self._failed(e))

    def _started(self,url,lan):
        self.busy=False
        if lan:
            try: ips=sorted({x[4][0] for x in socket.getaddrinfo(socket.gethostname(),None,socket.AF_INET) if not x[4][0].startswith('127.')})
            except OSError:ips=[]
            addresses='\n'.join('http://'+ip+':'+str(self.port)+'/play' for ip in ips)
            self.status.set('사람끼리 하는 방이 열렸습니다. 같은 네트워크에서 접속:\n'+(addresses or '이 컴퓨터의 네트워크 주소를 확인해 주세요.'))
        else:self.status.set('AI 게임이 열렸습니다. 관전 창을 닫아도 진행 중인 관전 판은 계속됩니다.')
        self._open(url)

    def _failed(self,message):self.busy=False;self.status.set('실행하지 못했습니다.');messagebox.showerror('게임을 열 수 없습니다',message)

    def _open(self,url):
        browsers=[Path(os.environ.get('PROGRAMFILES(X86)',r'C:\Program Files (x86)'))/'Microsoft/Edge/Application/msedge.exe',
                  Path(os.environ.get('PROGRAMFILES',r'C:\Program Files'))/'Google/Chrome/Application/chrome.exe']
        browser=next((p for p in browsers if p.is_file()),None)
        if not browser:
            messagebox.showerror('게임 창을 열 수 없습니다','Microsoft Edge 또는 Chrome을 찾지 못했습니다.');return
        profile=ROOT.parent/'game-window-profile';profile.mkdir(exist_ok=True)
        subprocess.Popen([str(browser),'--app='+url,'--user-data-dir='+str(profile),'--no-first-run','--disable-sync'],
                         stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

    def open_again(self):
        if not self.server or self.server.poll() is not None:return messagebox.showinfo('아직 열리지 않았습니다','먼저 게임을 열어 주세요.')
        self._open(f'http://127.0.0.1:{self.port}/play')

    def stop(self):
        if not self.server or self.server.poll() is not None:return self.status.set('이 실행기로 켠 서버가 없습니다.')
        self.server.terminate();self.server=None;self.status.set('이 실행기로 켠 게임 서버를 종료했습니다.')

if __name__=='__main__':
    root=tk.Tk();Launcher(root);root.mainloop()
