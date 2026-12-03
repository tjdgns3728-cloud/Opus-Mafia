"""마지막 투표: Windows에서 브라우저 없이 실행하는 게임 창."""
from __future__ import annotations
import json
import os
from pathlib import Path
import subprocess
import sys
import tkinter as tk
from tkinter import ttk, messagebox

HERE = Path(__file__).resolve().parent
BG, PANEL, CARD = '#151719', '#222527', '#2d3030'
TEXT, MUTED, GOLD = '#eee9de', '#b6b5ad', '#d9bc80'
GREEN, RED = '#b6d1ba', '#e4a59a'
ROLE_INFO = {
    'citizen': '밤마다 한 집을 지켜보고 방문한 사람을 봅니다.',
    'detective': '밤마다 한 명을 찾아가 마피아인지 조사합니다.',
    'doctor': '밤마다 다른 한 명을 찾아가 공격으로부터 보호합니다.',
    'mafia': '밤마다 시민 편을 공격합니다. 동료 마피아를 압니다.',
}
PHASE = {'talk':'대화', 'nomination':'고발 투표', 'verdict':'재판 투표', 'night':'밤 행동', 'ended':'게임 종료'}

class Game:
    def __init__(self, root):
        self.root = root
        self.root.title('마지막 투표')
        self.root.geometry('1320x820')
        self.root.minsize(1040, 700)
        self.root.configure(bg=BG)
        self.root.protocol('WM_DELETE_WINDOW', self.close)
        self.state = None
        self.role_choice = tk.StringVar(value='random')
        self.target = tk.StringVar(value='')
        self.status = tk.StringVar(value='')
        self.proc = None
        self.photo = None
        style = ttk.Style(root)
        if 'clam' in style.theme_names(): style.theme_use('clam')
        style.configure('TCombobox', fieldbackground='#383b3a', background='#383b3a', foreground=TEXT, padding=6, arrowsize=15)
        self.show_start()

    def button(self, parent, text, command, accent=False):
        return tk.Button(parent, text=text, command=command, font=('맑은 고딕', 10, 'bold' if accent else 'normal'),
            bg='#b89a63' if accent else '#363a39', fg='#161718' if accent else TEXT,
            activebackground='#e2c587', activeforeground='#161718', relief='flat', padx=13, pady=8, cursor='hand2')

    def label(self, parent, text='', size=11, color=TEXT, bg=None, bold=False, **kw):
        return tk.Label(parent, text=text, bg=bg or PANEL, fg=color,
                        font=('맑은 고딕', size, 'bold' if bold else 'normal'), justify='left', anchor='w', **kw)

    def clear(self):
        for w in self.root.winfo_children(): w.destroy()

    def show_start(self):
        self.clear()
        outer = tk.Frame(self.root, bg=BG, padx=30, pady=28); outer.pack(fill='both', expand=True)
        self.label(outer, '마지막 투표', 28, GOLD, BG, True).pack(anchor='w')
        self.label(outer, '말을 듣고, 한 표를 고르세요.', 14, TEXT, BG).pack(anchor='w', pady=(4,18))
        body = tk.Frame(outer, bg=PANEL, padx=26, pady=22); body.pack(fill='both', expand=True)
        try:
            image = tk.PhotoImage(file=str(HERE/'meeting-room.png'))
            self.photo = image.subsample(2, 2)
            tk.Label(body, image=self.photo, bg=PANEL).pack(anchor='w', pady=(0,15))
        except tk.TclError:
            pass
        self.label(body, '7명 중 2명은 마피아입니다.', 16, GOLD, PANEL, True).pack(anchor='w')
        self.label(body, '낮에는 대화하고 투표합니다. 밤에는 각자의 행동을 고릅니다.\n시민 편은 마피아를 모두 찾고, 마피아는 시민 편과 같은 수가 되면 이깁니다.', 11, TEXT, PANEL).pack(anchor='w', pady=(8,16))
        self.label(body, '내 직업을 고르세요', 11, TEXT, PANEL, True).pack(anchor='w')
        choices = tk.Frame(body, bg=PANEL); choices.pack(anchor='w', pady=6)
        for text, value in [('무작위','random'),('시민','citizen'),('경찰','detective'),('의사','doctor'),('마피아','mafia')]:
            tk.Radiobutton(choices, text=text, value=value, variable=self.role_choice, bg=PANEL, fg=TEXT,
                selectcolor=CARD, activebackground=PANEL, activeforeground=TEXT, font=('맑은 고딕',10)).pack(side='left', padx=(0,15))
        self.label(body, '상대 여섯 명은 정해진 규칙으로 움직이는 컴퓨터입니다. 실제 AI 모델은 아닙니다.', 10, MUTED, PANEL).pack(anchor='w', pady=(8,18))
        self.button(body, '게임 시작', self.start, True).pack(anchor='w')

    def start(self):
        if self.proc is None:
            node = HERE/'runtime'/'node.exe'
            if not node.is_file():
                messagebox.showerror('실행할 수 없습니다', '게임 실행 파일을 찾지 못했습니다. 게임 폴더 전체가 있는지 확인해 주세요.')
                return
            try:
                self.proc = subprocess.Popen([str(node), str(HERE/'worker.js')], cwd=str(HERE),
                    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                    text=True, encoding='utf-8', creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
            except OSError as e:
                messagebox.showerror('실행할 수 없습니다', str(e)); return
        self.send('start', role=self.role_choice.get())

    def send(self, action, **data):
        try:
            self.proc.stdin.write(json.dumps({'action':action, **data}, ensure_ascii=False)+'\n')
            self.proc.stdin.flush()
            line = self.proc.stdout.readline()
            if not line: raise RuntimeError('게임 진행 프로그램이 예기치 않게 멈췄습니다.')
            reply = json.loads(line)
            if not reply.get('ok'):
                messagebox.showinfo('다시 골라 주세요', reply.get('error','행동을 처리하지 못했습니다.'))
                return
            self.state = reply['state']
            self.render()
        except (OSError, ValueError, RuntimeError) as e:
            messagebox.showerror('게임 진행 오류', str(e))

    def pname(self, pid):
        p = next((p for p in self.state['players'] if p['id']==pid), None)
        return p['name'] if p else '없음'

    def select_target(self):
        selected = self.target.get()
        for p in self.state['players']:
            if selected == p['name'] + (' (탈락)' if not p['alive'] else ''): return p['id']
        return None

    def say(self, kind): self.send('say', kind=kind, target=self.select_target())
    def vote(self, choice): self.send('vote', choice=choice)
    def night(self, skip=False): self.send('night', target=None if skip else self.select_target())

    def render(self):
        s=self.state; me=s['me']; self.clear()
        head=tk.Frame(self.root,bg=BG,padx=18,pady=10); head.pack(fill='x')
        self.label(head,'마지막 투표',20,GOLD,BG,True).pack(side='left')
        self.label(head,f"{s['day']}일째  ·  {PHASE[s['phase']]}",12,TEXT,BG,True).pack(side='right')
        outer=tk.Frame(self.root,bg=BG,padx=12,pady=3); outer.pack(fill='both',expand=True)
        left=tk.Frame(outer,bg=PANEL,width=205,padx=15,pady=14);left.pack(side='left',fill='y',padx=(0,8));left.pack_propagate(False)
        right=tk.Frame(outer,bg=PANEL,width=230,padx=15,pady=14);right.pack(side='right',fill='y',padx=(8,0));right.pack_propagate(False)
        center=tk.Frame(outer,bg=PANEL);center.pack(side='left',fill='both',expand=True)
        self.left_panel(left); self.right_panel(right)
        heading=tk.Frame(center,bg=PANEL,padx=16,pady=10);heading.pack(fill='x')
        self.label(heading,'마을 대화',15,TEXT,PANEL,True).pack(side='left')
        self.label(heading,'대화는 사실이 아닐 수도 있습니다',9,MUTED,PANEL).pack(side='right')
        logbox=tk.Frame(center,bg=PANEL);logbox.pack(fill='both',expand=True,padx=15)
        scroll=tk.Scrollbar(logbox);scroll.pack(side='right',fill='y')
        log=tk.Text(logbox, bg='#1b1e1f',fg=TEXT,insertbackground=TEXT,relief='flat',wrap='word',font=('맑은 고딕',11),
            padx=12,pady=10,spacing3=8,yscrollcommand=scroll.set,state='normal')
        log.pack(side='left',fill='both',expand=True);scroll.config(command=log.yview)
        log.tag_configure('system',foreground=GOLD);log.tag_configure('private',foreground=GREEN)
        log.tag_configure('speech',foreground=TEXT);log.tag_configure('vote',foreground=MUTED)
        for item in s['log']:
            line=(item['who']+'  ' if item.get('who') else '')+item['text']+'\n'
            log.insert('end',line,item['type'])
        log.config(state='disabled');log.see('end')
        actions=tk.Frame(center,bg=PANEL,padx=15,pady=12);actions.pack(fill='x')
        self.action_panel(actions)
        foot=tk.Frame(self.root,bg=BG,padx=14,pady=7);foot.pack(fill='x')
        self.button(foot,'게임 방법',self.show_help).pack(side='left')
        self.label(foot,'기권할 수 있습니다. · 대화와 목격 기록은 서로 다를 수 있습니다.',9,MUTED,BG).pack(side='right')

    def left_panel(self, panel):
        s=self.state; me=s['me']; role=me['role']
        self.label(panel,'내 직업',11,MUTED,PANEL,True).pack(anchor='w')
        self.label(panel,s['roleNames'][role],18,GOLD,PANEL,True).pack(anchor='w',pady=(4,2))
        self.label(panel,ROLE_INFO[role],10,TEXT,PANEL,wraplength=170).pack(anchor='w')
        if me['partner'] is not None:self.label(panel,'동료: '+self.pname(me['partner']),10,GREEN,PANEL).pack(anchor='w',pady=5)
        self.label(panel,'참가자',12,TEXT,PANEL,True).pack(anchor='w',pady=(24,8))
        for p in s['players']:
            line=tk.Frame(panel,bg=CARD,padx=7,pady=6);line.pack(fill='x',pady=2)
            self.label(line,p['name']+(' (나)' if p['id']==0 else ''),10,TEXT if p['alive'] else MUTED,CARD).pack(side='left')
            self.label(line,'생존' if p['alive'] else '탈락',9,GREEN if p['alive'] else MUTED,CARD).pack(side='right')

    def right_panel(self, panel):
        s=self.state
        self.label(panel,'투표 현황',12,TEXT,PANEL,True).pack(anchor='w')
        if s['phase'] in ('nomination','verdict'):
            options=([('유죄','guilty'),('무죄','innocent'),('기권','abstain')] if s['phase']=='verdict' else
                     [(p['name'],p['id']) for p in s['players'] if p['alive']]+[('기권',None)])
            for name,value in options:
                count=sum(v['choice']==value for v in s['votes'])
                row=tk.Frame(panel,bg=PANEL);row.pack(fill='x',pady=3)
                self.label(row,name,10,TEXT,PANEL).pack(side='left')
                self.label(row,f'{count}표',10,GOLD,PANEL,True).pack(side='right')
        else:self.label(panel,'투표가 시작되면\n한 사람씩 표시됩니다.',10,MUTED,PANEL).pack(anchor='w',pady=8)
        self.label(panel,'내가 확인한 것',12,TEXT,PANEL,True).pack(anchor='w',pady=(24,8))
        records=s['me']['private']
        if not records:self.label(panel,'아직 없습니다.',10,MUTED,PANEL).pack(anchor='w')
        for x in records:
            if x['kind']=='investigation': desc=self.pname(x['target'])+' 조사: '+('마피아' if x['mafia'] else '시민 편')
            else: desc=self.pname(x['target'])+' 집 방문: '+(', '.join(self.pname(i) for i in x['visitors']) or '없음')
            self.label(panel,f"{x['day']}일 밤\n{desc}",10,GREEN,PANEL,wraplength=190).pack(anchor='w',pady=4)

    def target_picker(self,panel,all_players=False):
        s=self.state
        options=[p['name']+(' (탈락)' if not p['alive'] else '') for p in s['players'] if p['id']!=0 and (all_players or p['alive'])]
        row=tk.Frame(panel,bg=PANEL);row.pack(fill='x',pady=(2,8))
        self.label(row,'대상',10,MUTED,PANEL).pack(side='left',padx=(0,8))
        if self.target.get() not in options:self.target.set(options[0] if options else '')
        ttk.Combobox(row,textvariable=self.target,values=options,state='readonly',width=18).pack(side='left')

    def action_panel(self,panel):
        s=self.state;me=s['me'];phase=s['phase']
        def line():
            f=tk.Frame(panel,bg=PANEL);f.pack(fill='x',pady=(3,0));return f
        if phase=='talk':
            if not s['spoke']:
                self.label(panel,'무슨 말을 할까요?' if me['alive'] else '대화를 지켜보세요',13,TEXT,PANEL,True).pack(anchor='w')
                if me['alive']:
                    self.target_picker(panel,True);row=line()
                    self.button(row,'확인한 게 있는지 묻기',lambda:self.say('ask')).pack(side='left',padx=(0,5))
                    self.button(row,'의심한다고 말하기',lambda:self.say('accuse')).pack(side='left',padx=(0,5))
                    self.button(row,'더 듣기',lambda:self.say('wait')).pack(side='left',padx=(0,5))
                    row=line()
                    if me['role']=='detective' and me['private']:self.button(row,'내 조사 결과 말하기',lambda:self.say('result')).pack(side='left',padx=(0,5))
                    if me['role']=='citizen' and me['private']:self.button(row,'그 집의 목격 말하기',lambda:self.say('witness')).pack(side='left',padx=(0,5))
                    if me['role']=='mafia':
                        self.button(row,'경찰인 척 마피아라고 주장',lambda:self.say('claim-mafia')).pack(side='left',padx=(0,5))
                        self.button(row,'경찰인 척 시민 편이라고 주장',lambda:self.say('claim-town')).pack(side='left')
                else:self.button(panel,'대화 보기',lambda:self.say('wait'),True).pack(anchor='w',pady=8)
            else:
                self.label(panel,'투표할까요?',13,TEXT,PANEL,True).pack(anchor='w')
                self.label(panel,'누구를 재판할지 고릅니다. 확신이 없으면 기권할 수 있습니다.',10,MUTED,PANEL).pack(anchor='w',pady=4)
                self.button(panel,'고발 투표 시작',lambda:self.send('nominate'),True).pack(anchor='w',pady=4)
        elif phase in ('nomination','verdict'):
            verdict=phase=='verdict'
            self.label(panel,(self.pname(s['nominee'])+'의 재판' if verdict else '누구를 재판할까요?'),13,TEXT,PANEL,True).pack(anchor='w')
            self.label(panel,('유죄가 투표할 수 있는 사람의 과반이면 처형합니다.' if verdict else '한 사람이 살아 있는 사람의 과반을 받아야 재판이 열립니다.'),10,MUTED,PANEL).pack(anchor='w',pady=3)
            if s['queue'] and s['queue'][0]==0:
                if verdict:
                    row=line()
                    for label,kind in [('유죄','guilty'),('무죄','innocent'),('기권','abstain')]:
                        count=sum(v['choice']==kind for v in s['votes'])
                        self.button(row,f'{label} · {count}표',lambda k=kind:self.vote(k)).pack(side='left',padx=(0,7))
                else:
                    self.target_picker(panel);row=line()
                    self.button(row,'선택한 사람에게 투표',lambda:self.vote(self.select_target()),True).pack(side='left',padx=(0,7))
                    self.button(row,'기권',lambda:self.vote(None)).pack(side='left')
            elif s['queue']:
                self.button(panel,self.pname(s['queue'][0])+'의 표 보기',lambda:self.send('botVote'),True).pack(anchor='w',pady=5)
        elif phase=='night':
            self.label(panel,'밤에 할 일',13,TEXT,PANEL,True).pack(anchor='w')
            if me['alive']:
                verb={'citizen':'지켜보기','detective':'조사','doctor':'보호','mafia':'공격'}[me['role']]
                self.label(panel,verb+'할 대상을 고르세요.',10,MUTED,PANEL).pack(anchor='w',pady=3)
                self.target_picker(panel);row=line()
                self.button(row,verb,lambda:self.night(False),True).pack(side='left',padx=(0,7))
                self.button(row,'건너뛰기',lambda:self.night(True)).pack(side='left')
            else:self.button(panel,'아침 보기',lambda:self.night(True),True).pack(anchor='w',pady=8)
        else:
            self.label(panel,str(s['winner'])+' 승리',16,GOLD,PANEL,True).pack(anchor='w')
            row=line();self.button(row,'전체 직업과 밤 행동 보기',self.show_after).pack(side='left',padx=(0,8))
            self.button(row,'새 게임',self.show_start,True).pack(side='left')

    def show_help(self):
        messagebox.showinfo('게임 방법', '낮에 대화한 뒤 고발 투표를 합니다. 한 명이 살아 있는 사람의 과반을 받으면 재판합니다.\n\n재판에서 투표할 수 있는 사람의 과반이 유죄를 골라야 처형됩니다. 기권도 가능합니다.\n\n밤에는 시민이 집을 지켜보고, 경찰은 조사하고, 의사는 보호하고, 마피아는 공격합니다. 경찰·의사·마피아는 대상의 집을 방문합니다. 방문만으로 마피아를 확정할 수는 없습니다.\n\n죽은 사람의 직업은 공개됩니다.')

    def show_after(self):
        s=self.state
        lines=['모든 참가자의 직업']+[p['name']+': '+s['roleNames'][p['role']] for p in s['players']]
        lines+=['','밤 행동']
        for h in s['history']:
            if h['phase']=='밤':lines.append(f"{h['day']}일 밤 · 공격 {self.pname(h['kill'])} / 보호 {self.pname(h['heal'])} / 조사 {self.pname(h['check'])}")
        messagebox.showinfo('게임이 끝난 뒤', '\n'.join(lines))

    def close(self):
        if self.proc and self.proc.poll() is None:
            try:self.proc.stdin.close();self.proc.wait(timeout=2)
            except (OSError,subprocess.TimeoutExpired):self.proc.terminate()
        self.root.destroy()

if __name__ == '__main__':
    root=tk.Tk();Game(root);root.mainloop()
