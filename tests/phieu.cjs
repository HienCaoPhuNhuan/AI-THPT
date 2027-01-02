// Kiểm thử DOM bằng dữ liệu giả lập. Chạy với Node.js và jsdom 26.
const {JSDOM,VirtualConsole}=require('jsdom')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8')
const html=read('index.html').replace(/<script src="([^?"]+).*?<\/script>/g,(_,f)=>'<script>'+read(f)+'</script>')
const errors=[],downloads=[]
const consoleDom=new VirtualConsole()
consoleDom.on('jsdomError',e=>errors.push(e.detail||e))
let lastCopy
const dom=new JSDOM(html,{
 url:'https://ai.test/',runScripts:'dangerously',virtualConsole:consoleDom,
 beforeParse(w){
  w.scrollTo=()=>{};w.Element.prototype.scrollIntoView=()=>{}
  w.navigator.clipboard={writeText:async s=>lastCopy=s}
  w.confirm=()=>true
  w.Blob=Blob;w.URL.createObjectURL=blob=>{downloads.push(blob);return 'blob:test'}
  w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=()=>{}
 }
})
const w=dom.window,d=w.document,$=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)]
const change=(el,s)=>{el.value=s;el.dispatchEvent(new w.Event('input',{bubbles:true}))}
const move=h=>{w.history.replaceState(null,'',h);w.render();if(errors[0])throw errors[0]}
const file=(name,body)=>({name,size:body.length,text:async()=>body})
const last=async()=>downloads.at(-1).text()
const ids=['10-4','10-7','11-5','11-7','11-8','12-4','12-5','12-6']
const codes=['10.C3.1/10.C3.2','10.D1.1/10.D2.1','11.C3.1','11.D1.1','11.D2.1','12.C2.1','12.C3.1','12.D1.1']
async function test(){
 assert.equal(all('a.card').length,3)
 move('#danh-gia')
 assert.equal(all('a.row').length,8)
 for(const [k,id] of ids.entries()){
  const [g,n]=id.split('-'),hash=`#lop-${g}/bai-${n}/thuc-hanh`
  move(hash)
  const unique=all('[id]').map(x=>x.id)
  assert.equal(new Set(unique).size,unique.length,'Trùng id '+id+' '+unique.filter((v,i)=>unique.indexOf(v)!==i))
  assert.equal(all('.book h2').length,4)
  assert.equal(all('.map button').length,4)
  assert.equal(all('.workshop legend').map(x=>x.textContent.split(' ')[0]).join('/'),codes[k])
  assert.equal(all('.stage').length,4)
  if(g!=='12')assert.ok(all('.book a[href^="https:"]').every(a=>a.host==='gemini.google.com'))
  $('.tryChoice').click();assert.ok($('#tryExplain').textContent)
  $('#runTrial').click();assert.ok(!$('#trial').hidden)
  change($('#e-first'),'Dự đoán <img data-test="hi">')
  $('#nextStep').click()
  assert.ok(!$('#stage1').hidden)
  assert.ok(!$('img[data-test]'))
  const method=$('#method')
  change(method,'Phân tích kết quả mẫu')
  assert.equal($('.offline').hidden,false)
  change($('#e-verify'),'Ý kiến về mẫu')
  change(method,method.options[1].value)
  assert.equal($('#e-verify').value,'')
  change(method,'Phân tích kết quả mẫu')
  assert.equal($('#e-verify').value,'Ý kiến về mẫu')
  $('#briefSave').click()
  assert.ok((await last()).includes('Dùng ví dụ soạn sẵn'))
  change(method,method.options[1].value)
  if(k===6){
   $('#measureRun').click()
   assert.ok($('#measureOut').textContent.includes('2/4'))
   $('#measureMore').click()
   assert.ok($('#measureOut').textContent.includes('4/4'))
  }
  for(const copy of all('[data-copy]')){
   const i=copy.dataset.copy
   change($('#e-q'+i),'Nhờ kiểm tra theo nguồn')
   copy.click()
   assert.equal(lastCopy.includes('Dữ kiện'),!(k===2&&i==='1'))
   change($('#e-r'+i),'Kết quả '+i)
  }
  change($('#e-verify'),'Có căn cứ')
  $('#nextStep').click()
  all('#stage2 [data-piece]').forEach((x,i)=>change(x,'Nội dung '+i))
  $('#nextStep').click()
  assert.ok($('#missing').textContent.includes('Còn ô trống'))
  change($('#e-own'),'Phần riêng của em')
  change($('#refCode'),'B07')
  assert.ok($('#missing').textContent.includes('Đã điền'),'Ô trống '+id)
  move(hash)
  assert.ok(!$('#stage3').hidden)
  assert.equal($('#e-own').value,'Phần riêng của em')
  $('#briefSave').click()
  const answer=await last()
  assert.ok(!answer.includes('Ý kiến về mẫu'))
  assert.ok(answer.includes('Nội dung 0') && !answer.includes('[Chưa ghi]'))
  if(k===6)assert.ok(answer.includes('Đúng 2/4')&&answer.includes('Đúng 4/4'))
  $('#save').click();assert.ok((await last()).startsWith(answer))
  move('#danh-gia/'+id)
  const batch=[file('a.txt',answer),file('b.txt',answer.replace('B07','B08')),file('x.txt','Không khớp')]
  await $('#studentFiles').onchange({target:{files:batch}})
  assert.equal($('#pickFile').options.length,2)
  assert.equal($('#studentRef').value,'B07')
  assert.ok(!$('img[data-test]'))
  $('input[value="Hiểu"]').click()
  if(k<2)$('input[name=mark1][value="Tốt"]').click()
  change($('#remark0'),'=2+1')
  const picker=$('#pickFile');picker.value='1';picker.onchange()
  assert.equal($('#studentRef').value,'B08')
  assert.equal($('#remark0').value,'')
  $('input[value="Đạt"]').click()
  picker.value='0';picker.onchange()
  assert.equal($('#remark0').value,'=2+1')
  $('#teacherNote').click()
  const feedback=await last();assert.ok(feedback.includes('Hiểu'))
  if(k<2)assert.ok(feedback.includes('Tốt'))
  $('#teacherCSV').click()
  const csv=await last()
  assert.equal(csv.split('\r\n').length,3)
  assert.ok(csv.includes('B07')&&csv.includes('B08')&&csv.includes('Đạt')&&csv.includes("'=2+1"))
  $('#teacherReset').click();assert.equal($('#pickFile').options.length,1)
  move(hash);$('#eraseWork').click();move(hash)
  assert.equal($('#e-first').value,'')
  assert.equal($('#e-own').value,'')
  if(errors[0])throw errors[0]
  console.log(id,'OK',codes[k])
 }
}
test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
