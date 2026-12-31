# Reads the output of measure-beats.sh: {K|S|H: [[seconds in the song, strength 1-9], ...]}
import json,sys
Z='0123456789abcdefghijklmnopqrstuvwxyz'
def dec(t):
    r={}
    for l in t.split('\n'):
        if l[:2] in('K:','S:','H:'):
            y=0;o=[]
            for i in range(2,len(l)-2,3):
                y+=Z.index(l[i])*36+Z.index(l[i+1]); 
                if l[i+2]!='0' or l[i:i+2]!='zz': o.append((30+y*.002,int(l[i+2])))
            r[l[0]]=o
    return r

if __name__ == '__main__': json.dump(dec(open(sys.argv[1]).read()), sys.stdout)  # python3 tools/beats.py pasted.txt > beats.json
