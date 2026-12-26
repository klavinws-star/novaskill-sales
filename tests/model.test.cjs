const {test}=require('node:test');
const assert=require('node:assert/strict');
const {months,funnels,scenario}=require('../model.js');
test('Daily observations and funnel cohorts',()=>{
 assert.deepEqual(months.map(m=>[m.warm,m.hot]),[[92,9],[127,14],[176,18]]);
 assert.deepEqual(funnels,[[100,64,18,7],[100,82,61,43]]);
 assert.equal((100*(176/92-1)).toFixed(1),'91.3');
 assert.equal((176/18).toFixed(1),'9.8');
 assert.equal((43/7).toFixed(1),'6.1');
 assert.deepEqual([176,420,690].map(n=>Math.round(n*.64)),[113,269,442]);
});
test('Minimum coverage and buffer',()=>{
 assert.deepEqual([6,7,8].map(n=>scenario(n,5).state),['Дефицит','Баланс','Резерв']);
 assert.equal(scenario(7,5).employees,10);
 assert.equal(scenario(7,6).employees,9);
 assert.equal(scenario(7,5).withCover,12);
 assert.equal(scenario(7,6).withCover,11);
 assert.equal(scenario(6,5).spare,-6);
 assert.equal(scenario(7,5).spare,1);
 for(const d of [5,6])for(let n=3;n<=14;n++){
 const x=scenario(n,d);assert.equal(x.load*n,48);
 assert.equal(x.capacity,n*7);assert.equal(x.spare,n*7-48);
 assert.ok((x.employees-1)*d<7*n&&x.employees*d>=7*n);
 }
});

