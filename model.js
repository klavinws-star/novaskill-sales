'use strict';
const months = [
  {name:'Июнь',warm:92,hot:9},
  {name:'Июль',warm:127,hot:14},
  {name:'Август',warm:176,hot:18}
];
const funnels = [[100,64,18,7],[100,82,61,43]];
function scenario(count,days) {
  if(!Number.isInteger(count)||count<1||![5,6].includes(days)) throw new RangeError();
  const demand=48, hours=7, capacity=count*hours, spare=capacity-demand;
  const minimum=Math.ceil(demand/hours);
  const employees=Math.ceil(count*7/days);
  return {capacity,spare,load:demand/count,utilization:demand/capacity*100,
    employees,withCover:employees+2,
    state:count<minimum?'Дефицит':count===minimum?'Баланс':'Резерв'};
}
if(typeof module!=='undefined') module.exports={months,funnels,scenario};
