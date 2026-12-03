import json
import os
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent

def run_round(role):
    proc = subprocess.Popen([str(HERE/'runtime'/'node.exe'), str(HERE/'worker.js')],
                            stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                            text=True, encoding='utf-8',
                            creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    def call(action, **kwargs):
        proc.stdin.write(json.dumps({'action':action,**kwargs})+'\n');proc.stdin.flush()
        result=json.loads(proc.stdout.readline())
        assert result['ok'],result
        return result['state']
    try:
        s=call('start',role=role)
        assert len(s['players'])==7
        assert all('role' not in p for p in s['players'])
        assert s['me']['role']==role
        for _ in range(400):
            if s['phase']=='ended':
                assert all('role' in p for p in s['players'])
                return
            if s['phase']=='talk':s=call('nominate') if s['spoke'] else call('say',kind='wait',target=None)
            elif s['phase'] in ('nomination','verdict'):
                if s['queue'][0]==0:s=call('vote',choice='abstain' if s['phase']=='verdict' else None)
                else:s=call('botVote')
            elif s['phase']=='night':
                possible=[p for p in s['players'] if p['id']!=0 and p['alive'] and p['id']!=s['me']['partner']]
                s=call('night',target=possible[0]['id'] if possible and s['me']['alive'] else None)
            else:raise AssertionError(s['phase'])
        raise AssertionError('game did not finish')
    finally:
        proc.stdin.close();proc.wait(timeout=5)

for role in ('citizen','detective','doctor','mafia'):
    for _ in range(5): run_round(role)
print('게임 연결 확인: 직업 4종, 20판 종료, 게임 중 다른 사람의 직업 비공개')
