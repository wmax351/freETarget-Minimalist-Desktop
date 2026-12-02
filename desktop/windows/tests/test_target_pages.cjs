const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..','..','..');
const files=[
 'desktop/windows/app/assets/index.html',
 'desktop/macos/app/assets/index.html',
 'desktop/macos/ios/freETargetIOS/Web/index.html',
 'android/app/src/main/assets/index.html'
];
for(const file of files){
 const html=fs.readFileSync(path.join(root,...file.split('/')),'utf8');
 function source(name){const start=html.indexOf('function '+name+'(){'),end=html.indexOf('\n}',start);assert.ok(start>=0&&end>start,file+' '+name);return html.slice(start,end+2)}
 const elements=new Map(),$=id=>{if(!elements.has(id))elements.set(id,{id,value:id==='discipline'?'pistol':'',classList:{toggle(){},add(){},remove(){}}});return elements.get(id)};
 let drawn;
 const ctx={$,liveTarget:{classList:{toggle(){}}},zoom:1,targetPanX:0,targetPanY:0,running:true,reviewingHistory:false,ended:false,runtime:{},stage:'record',shots:[],sightingShots:[],selected:-1,historySeriesIndex:0,scorecardFocusSeries:null,activeRules:{fiveSeriesCount:8},pageSize:5,targetSeriesSize:()=>ctx.pageSize,currentStage:()=>({kind:ctx.stage}),isFiveLive:()=>!!ctx.runtime.five,setTargetOverlaysHidden(){},drawTarget:(svg,data,focus)=>{drawn={data:Array.from(data),focus}}};
 vm.createContext(ctx);
 vm.runInContext(source('renderTarget')+'\n'+source('fiveRenderTarget')+'\nfunction fiveCurrentShots(){const f=runtime.five;return (f.isSighting?sightingShots:shots).slice(f.isSighting?f.sightingStart:f.recordStart)}',ctx);
 const fire=n=>Array.from({length:n},(_,i)=>({id:i}));
 ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 1 · 0\/5/);
 ctx.shots=fire(5);ctx.selected=4;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 1 · 5\/5/);assert.equal(drawn.data.length,5);assert.equal(drawn.focus,4);
 ctx.shots.push({id:5});ctx.selected=5;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 2 · 1\/5/);assert.equal(drawn.data[0].id,5);assert.equal(drawn.focus,0);
 ctx.scorecardFocusSeries=0;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 1 · 5\/5/);ctx.scorecardFocusSeries=null;
 ctx.reviewingHistory=true;ctx.historySeriesIndex=1;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Saved session · Series 2 · 1 shots/);ctx.reviewingHistory=false;
 ctx.shots=fire(10);ctx.selected=9;ctx.ended=true;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 2 · 5\/5/);assert.equal(drawn.focus,4);ctx.ended=false;
 ctx.pageSize=1;ctx.shots=fire(1);ctx.selected=0;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 1 · 1\/1/);ctx.shots.push({id:1,miss:true});ctx.selected=1;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Series 2 · 1\/1/);assert.equal(drawn.data[0].miss,true);ctx.pageSize=5;
 ctx.stage='sighting';ctx.sightingShots=fire(5);ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Page 1 · 5\/5/);assert.equal(drawn.focus,4);
 ctx.sightingShots.push({id:5});ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Page 2 · 1\/5/);assert.equal(drawn.data[0].id,5);
 ctx.runtime.five={isSighting:false,recordSeries:2,recordStart:5,sightingStart:0};ctx.stage='record';ctx.shots=fire(5);ctx.selected=4;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Record Series 1 \/ 8 · 5 \/ 5/);assert.equal(drawn.focus,4);
 ctx.shots.push({id:5});ctx.selected=5;ctx.renderTarget();assert.match($('activeSeriesText').textContent,/Record Series 2 \/ 8 · 1 \/ 5/);assert.equal(drawn.data[0].id,5);assert.equal(drawn.focus,0);
 console.log('Target page transitions passed: '+file);
}
