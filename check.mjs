import assert from 'node:assert/strict'
const url = (process.argv[2] || 'http://127.0.0.1:5178') + '/api/battle'
const fighter = (kind, defense = 0) => ({kind,health:100,attack:10,defense})
const duel = (left,right) => fetch(url,{method:'POST', headers:{'Content-Type':'application/json'},body:JSON.stringify({left,right})})
const draw = await (await duel(fighter('Dragon',100),fighter('Warrior',100))).json()
assert.equal(draw.length,100)
for(const [i,t] of draw.entries()){
 assert.deepEqual(t.health,[100,100])
 assert.equal(t.actor,i%2)
}
assert.equal((await duel(fighter('Invalid'),fighter('Mage'))).status,400)
for(const kind of ['Dragon','Mage','Warrior']){
 const turns=await (await duel(fighter(kind),fighter('Mage'))).json()
 assert.ok(turns.length>0 && turns.length<=100)
 assert.ok(turns.length===100 || turns.at(-1).health.includes(0))
 for(const [i,t] of turns.entries()){
  const before = turns[i-1]?.health ?? [100,100]
  assert.equal(t.health[t.actor],before[t.actor])
  assert.ok(t.health.every((hp,j)=>hp>=0 && hp<=before[j]))
 }
}
console.log('Battle checks passed')
