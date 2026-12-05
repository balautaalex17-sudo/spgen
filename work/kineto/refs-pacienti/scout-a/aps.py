import json,urllib.request,sys,re
ids={"sp":738207604,"cpa":1667471086,"pb":1404183962,"hc":6502961756,"ptd":973466681,"trz":516851502,"wg":6758831796,"kh":1131203560,"mb":1003848915,"gcl":924620788,"exer":1505858367}
for k,i in ids.items():
    d=json.load(urllib.request.urlopen(f"https://itunes.apple.com/lookup?id={i}"))["results"][0]
    for kind,key in (("ip","screenshotUrls"),("ipad","ipadScreenshotUrls")):
        for n,u in enumerate(d.get(key,[]),1):
            u2=re.sub(r"/\d+x\d+bb(-\d+)?\.(\w+)$",r"/1600x1600bb.jpg",u)
            f=f"cand3/{k}-{kind}{n}.jpg"
            try:
                urllib.request.urlretrieve(u2,f)
            except Exception as e:
                print("fail",f,e)
    print(k,d["trackName"])
