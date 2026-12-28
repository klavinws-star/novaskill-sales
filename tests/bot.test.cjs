const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const context = {PropertiesService:{getScriptProperties:()=>new Map()}};
vm.runInNewContext(fs.readFileSync(__dirname+'/../bot/Code.gs','utf8'),context);
test('email syntax, aliases, Cyrillic and multiple addresses',()=>{
  for(const s of ['test+1@example.com','nova@example.co.uk','проверка@пример.рф','o.neil@example.com']){
    assert.ok(context.valid_(s),s);
  }
  for(const s of ['', 'test', '@example.com','two@ex@x.org','a..b@test.net','a@-ex.com','a@nodot','name @test.net','a@x.org b@x.org','=IMPORTDATA("example.com")@invalid.example']){
    assert.ok(!context.valid_(s),s);
  }
});
test('a failed write cannot produce a success response',()=>{
  const results=[];
  context.telegram_=(_,payload)=>results.push(payload);
  context.inbox_=()=>({getParent:()=>({getUrl:()=>'https://docs.google.com/'}),getSheetId:()=>1});
  const m={chat:{id:123},text:'test@example.com'};
  context.respond_(m);
  assert.match(results[0].text,/Не удалось подтвердить/);
  assert.ok(!results[0].reply_markup);
  context.respond_({...m,text:'/start'});
  assert.match(results[1].text,/публичный/);
  context.respond_({...m,text:'invalid'});
  assert.match(results[2].text,/Нужен один email/);
});