"""Compare durable notices with messages in the disposable Mailpit instance."""
import json
import sys
from urllib.request import urlopen

def get(path):
    with urlopen('http://127.0.0.1:8053/api/v1/'+path,timeout=5) as response:
        return json.load(response)

messages=get('messages?limit=200')['messages']
assert len(messages)==int(sys.argv[1]) and messages
for row in messages:
    message=get('message/'+row['ID'])
    assert all(to['Address'].endswith('@example.test') for to in message['To'])
    title=message['Subject'].removeprefix('Referral Network · ')
    body=message['Text'].strip().replace('\r\n','\n')
    assert body==title or body==title+'\n\nSign in and open Inbox for details.\nLocal test message.'
    assert not message.get('Attachments')
print(len(messages),'local emails matched sent notices after SMTP recovery')
