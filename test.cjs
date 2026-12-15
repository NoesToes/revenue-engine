const fs=require('node:fs'),assert=require('node:assert/strict')
const source=fs.readFileSync('index.html','utf8').split('<script id=engine>')[1].split('</script>')[0]
const {header,audit}=new Function(source+';return {header,audit}')()
const check=rows=>audit([header,...rows].join('\n'),'2026-12-14')
const lines=[]
for(let i=0;i<400;i++){
 const a=i+',a'+i+',7000,open,2026-01-01'
 lines.push(a,a,i+',b'+i+',9000,unsold,',i+',c'+i+',13000.12,'+['open','sold','dismissed','partial'][i%4]+',')
}
const start=performance.now(),result=check(lines),ms=performance.now()-start
assert(ms<10000)
assert.equal(result.total,130001200)
assert.equal(result.duplicates,400)
assert.equal(result.review,100)
assert.equal(result.ledger.length,400)
result.ledger.forEach(([id,count,state,value],i)=>{
 assert.equal(id,String(i));assert.equal(count,3)
 assert.equal(state,['Overdue','Closed · won','Closed · dismissed','Review'][i%4])
 assert.equal(value,i%4===0?1300012:0)
})
for(const rows of [['1,a,5,reopened,'],['1,,5,open,'],[',a,5,open,'],['1,a,5,open,','1,a,5,sold,'],['1,a,5,open,','2,a,5,open,'],['1,a,5,sold,','1,b,5,lost,'],['1,a,5,open,2026-02-30'],['1,a,-5,open,']]){
 const r=check(rows);assert.equal(r.total,0);assert.equal(r.review,r.ledger.length)
}
assert.equal(check(['1,a,7000,open,','1,b,9000,open,','1,c,13000,open,']).total,1300000)
console.log('PASS',lines.length,'rows',result.ledger.length,'groups',ms.toFixed(2),'ms')
if(process.argv.includes('--sample'))fs.writeFileSync('sample.csv',[header,...lines].join('\n'))
const elements={}
function element(){
 return {children:[],replaceChildren(){this.children=[]},append(child){this.children.push(child)},appendChild(child){this.append(child);return child},insertRow(){return this.appendChild(element())},insertCell(){return this.appendChild(element())},click(){this.onclick()}}
}
const doc={getElementById:id=>elements[id]??=element(),createElement:element}
const ui=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
new Function('document',source+'\n'+ui)(doc)
assert.equal(elements.cards.children[0].children[0].textContent,'$14,800.00')
assert.equal(elements.rows.children.length,4)
console.log('Demo rendering logic passed')
