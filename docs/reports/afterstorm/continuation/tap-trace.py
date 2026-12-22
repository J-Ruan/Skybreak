import sys,pathlib
src=pathlib.Path("docs/handoff/afterstorm/startup.py").read_text()
src=src.replace("page.evaluate(OBSERVE)",'''page.evaluate(OBSERVE)
        page.evaluate("""()=>{
const out=readiness.trace=[];
function mark(tag){out.push([tag,Math.round(performance.now())])}
for(let n of ['touchstart','touchend','pointerdown','pointerup','click']) document.addEventListener(n,e=>mark(n+e.timeStamp),true)
const base=lobby.frame; lobby.frame=(...args)=>{let t=performance.now();base(...args);if(performance.now()>t+3)out.push(['base',t,performance.now()])};
const fn=prepare;prepare=async()=>{mark('preparing');await fn();mark('prepared')};
new PerformanceObserver(list=>{for(const e of list.getEntries())out.push(['LT',e.startTime,e.duration])}).observe({entryTypes:['longtask']});
}""")''').replace("for name in (['old','new']","for name in (['old','new']").replace('for name in (["new","old"] if i==1 else ["old","new"]):','for name in ["new"]:')
exec(src)
