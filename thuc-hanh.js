// Dữ liệu học sinh chỉ được điền vào value hoặc textContent, không chèn vào HTML.
const levels = ['Đạt','Hiểu','Tốt']
const noEvidence = 'Cần bổ sung minh chứng'
const docLink = (url,label) => `<a target="_blank" rel="noopener noreferrer" href="${url}">${label} ↗</a>`
const aiLinks = {
 school:docLink('https://gemini.google.com/app','Mở Gemini'),
 chat:docLink('https://chatgpt.com/','Mở ChatGPT'),
 tm:docLink('https://teachablemachine.withgoogle.com/train','Teachable Machine'),
 mit:docLink('https://appinventor.mit.edu/','MIT App Inventor'),
 ml:docLink('https://ml5js.org/','ml5.js'),
 tf:docLink('https://www.tensorflow.org/js','TensorFlow.js')
}
function accessLine(g){
 return g<12?'Chỉ dùng Gemini với tài khoản do trường quản lí. Kiểm tra đúng tài khoản trước khi gửi.':'Chọn công cụ phù hợp với nhiệm vụ, quy định của trường và điều kiện độ tuổi của dịch vụ. Nếu dùng ChatGPT cá nhân khi chưa đủ 18 tuổi, em cần có sự cho phép của cha mẹ hoặc người giám hộ.'
}
function bridgeLesson(k){
 const [heading,why,rows,end]=missions[k].bridge
 return `<section class="bridge"><h3>${heading}</h3><p>${why}</p>
 <dl>${rows.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p>${end}</p></section>`
}
function rubric(k,teacher=false){
 const m=missions[k]
 return `<div class="scaleIntro">Đọc từ Đạt đến Tốt. Mức sau bao gồm những gì đã làm được ở mức trước. Mỗi mã được xem riêng.</div>`+
 m.criteria.map(([code,skill,where,...lines],i)=>`<fieldset class="criteria">
 <legend>${code} · ${skill}</legend><p class="muted">Minh chứng · ${where}</p>
 ${levels.map((level,j)=>`<label class="level level${j}">${teacher?`<input type="radio" name="mark${i}" value="${level}">`:''}<b>${level}</b><span>${lines[j]}</span></label>`).join('')}
 ${teacher?`<label class="need"><input type="radio" name="mark${i}" value="${noEvidence}"><b>${noEvidence}</b></label><p class="muted">Gợi ý hỗ trợ · ${lines[3]}</p>
 <label class="entry"><b>Nhận xét cho ${code}</b><textarea id="remark${i}" rows="2" placeholder="Chi tiết quan sát được… Việc em cần thử tiếp…"></textarea></label>`:''}
 </fieldset>`).join('')
}
function answerBox(id,label,hint='',rows=3,optional=false){
 return `<label class="entry" for="e-${id}"><b>${label}</b>${hint?`<span class="support">${hint}</span>`:''}</label>
 <textarea id="e-${id}" rows="${rows}" data-piece="${id}" ${optional?'data-optional':''} placeholder="Ghi phần của em tại đây…"></textarea>`
}
function outputForm(m){
 if(!m.columns) return m.fields.map(([a,b],i)=>answerBox('p'+i,a,b)).join('')
 const rowLabels=m.id!=='11-5'
 const n=m.fields.length-(m.id==='11-5'?0:1)
 return `<div class="writingGrid"><table><thead><tr>${rowLabels?'<th scope="col">Phần việc</th>':''}${m.columns.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
 <tbody>${m.fields.slice(0,n).map(([row,hint],i)=>`<tr>${rowLabels?`<th scope="row">${row}<span>${hint}</span></th>`:''}${m.columns.map((col,j)=>{
 const id=`p${i}-${j}`
 return `<td data-col="${col}"><textarea aria-label="${row} · ${col}" rows="${m.id==='11-5'?2:3}" id="e-${id}" data-piece="${id}" placeholder="${col==='Công cụ'?'Tên công cụ':col}"></textarea></td>`
 }).join('')}</tr>`).join('')}</tbody></table></div>`+
 (n<m.fields.length?answerBox('p'+n,...m.fields[n]):'')
}
function dialogue(m,g){
 const toolsFor12=g===12 && !m.experiment
 const ways=m.experiment?['Thử bằng số đo trên trang','Thử ảnh với Teachable Machine','Công cụ phân loại khác được phép','Phân tích kết quả mẫu']:
 [g<12?'Gemini · tài khoản trường':'Gemini',...(toolsFor12?['ChatGPT','Trợ lí khác được phép']:[]),g<12?'Em thao tác theo lượt với Gemini của trường':'Trợ lí trên thiết bị chung','Phân tích kết quả mẫu']
 const list=m.experiment?[aiLinks.tm,aiLinks.mit,aiLinks.ml,aiLinks.tf]:toolsFor12?[aiLinks.school,aiLinks.chat]:[aiLinks.school]
 return `<p>${m.aim}</p><p class="safeUse">${accessLine(g)} Chỉ dùng dữ kiện giả định của đề. Không gửi tên, tài khoản, ảnh người hoặc đoạn trò chuyện riêng.</p>
 <div class="gotoTools">${list.join(' ')}</div>
 <p class="muted">Nếu không mở được công cụ, hãy báo giáo viên và dùng kết quả mẫu để luyện trước.</p><label class="entry" for="method"><b>Chọn cách thực hiện để mở phiếu thử</b></label><select id="method" data-piece="method"><option value="">Chọn một cách…</option>${ways.map(v=>`<option>${v}</option>`).join('')}</select>
 <p class="muted" id="methodNote" role="status"></p>
 <div id="whichTool" hidden>${answerBox('which','Tên công cụ em đã dùng','',1)}</div>
 <div id="trialWork" hidden><div class="sampleMode" hidden>Đang dùng ví dụ soạn sẵn để luyện. Ghi rõ phần tự kiểm tra. ${m.id==='10-4'?'Em cần thực sự thử lời nhắc trên Gemini của trường để có minh chứng cho 10.C3.2.':'Không ghi đây là kết quả do em chạy.'}</div>
 ${m.experiment?experimentUI():`<p class="muted directOnly">Viết chỉ dẫn, bấm sao chép rồi dán vào ô trò chuyện của công cụ. Bấm gửi, đọc câu trả lời và quay lại đây để ghi phần cần kiểm tra. Trang không tự gửi dữ liệu đến AI.</p>
 ${m.turns.map(([guide,stem,action,example],i)=>`<section class="turn">
 <small>Lượt ${i+1} · ${i===1&&m.id==='11-5'?'Gửi tiếp trong cùng cuộc trò chuyện':'Kèm dữ kiện gốc'}</small><b>${guide}</b>
 ${answerBox('q'+i,'Lời nhắc của em',stem)}
 <button class="copyBtn" data-copy="${i}">${i===1&&m.id==='11-5'?'Sao chép lời nhắc':'Sao chép lời nhắc và dữ kiện'}</button>
 <div role="status" id="copied${i}" class="muted"></div><textarea id="manual${i}" aria-label="Chép tay nội dung lượt ${i+1}" readonly hidden></textarea>
 <div class="offline" hidden><b>Ví dụ soạn sẵn · Có thể có lỗi</b><p>${example}</p></div>
 ${answerBox('r'+i,'Kết quả cần đối chiếu',action)}
 </section>`).join('')}
 ${toolsFor12?`<details><summary>Nếu muốn so sánh hai trợ lí</summary>${answerBox('second','Cùng lời nhắc, công cụ thứ hai trả lời ra sao?','Nêu tên, một điểm giống hoặc khác và dữ kiện dùng để phân xử. Dùng thêm công cụ không làm tăng mức đánh giá.',3,true)}</details>`:''}`}
 ${answerBox('verify',...m.check)}</div>`
}
function workshop(k){
 const m=missions[k],g=lessons[k][0]
 const steps=['Đọc đề',g<12?'Thử Gemini':'Thử công cụ','Làm sản phẩm','Tự giải thích']
 return `<section class="workshop" id="missionStart">
 <small>Thực hành · Lớp ${g} / Bài ${lessons[k][1]}</small><h2>${m.title}</h2>
 <p class="deliver"><b>Em sẽ nộp</b> · ${m.product}, kèm lời giải thích của riêng em.</p>
 <details><summary>Thế nào là Đạt, Hiểu và Tốt?</summary>${rubric(k)}</details>
 <div class="stageRail" role="group" aria-label="Bốn bước thực hành">${steps.map((n,i)=>`<button data-stage="${i}" aria-controls="stage${i}"><span>${i+1}</span>${n}</button>`).join('')}</div>
 <div class="givenTask"><small>Dữ kiện để em làm bài</small><p>${m.source}</p>${m.data?illustration(['grid',...m.data]):''}</div>
 <div id="stage0" class="stage"><h3 tabindex="-1">1. Tự dự đoán trước khi mở AI</h3>
 <p>Nếu làm theo nhóm, hãy ghi ý kiến riêng trước khi trao đổi. Em có thể đổi ý sau khi kiểm tra.</p>${answerBox('first',...m.before)}
 <details><summary>Gợi ý nếu em chưa biết bắt đầu từ đâu</summary><p>${m.criteria[0][6]}</p></details></div>
 <div id="stage1" class="stage" hidden><h3 tabindex="-1">2. ${g<12?'Thực hành trên Gemini của trường':'Thực hành với công cụ em chọn'}</h3>
 <details class="recap"><summary>Xem dự đoán ban đầu của em</summary><div data-recap="0"></div></details>
 ${dialogue(m,g)}</div>
 <div id="stage2" class="stage" hidden><h3 tabindex="-1">3. Hoàn thiện sản phẩm của em</h3>
 <details class="recap"><summary>Đọc lại ghi chép lúc thử</summary><div data-recap="1"></div></details>
 <p>${m.columns?'Điền bảng với dữ kiện em đã kiểm.':'Dùng lời của em để viết từng phần. Có thể dùng dấu → hoặc xuống dòng để vẽ sơ đồ.'}</p>
 ${outputForm(m)}${m.extension?`<details><summary>Luyện thêm · Không dùng để xếp mức</summary>${answerBox('extra',...m.extension,3,true)}</details>`:''}
 <div class="reminder"><b>Kiểm tra trước khi chuyển bước</b><p>${m.review}</p></div></div>
 <div id="stage3" class="stage" hidden><h3 tabindex="-1">4. Một điều kiện vừa thay đổi</h3>
 <details class="recap"><summary>Đọc lại sản phẩm em vừa làm</summary><div data-recap="2"></div></details>
 <p class="solo">Đóng cửa sổ AI. Tự trả lời bằng lời của mình. Em cũng có thể giải thích trực tiếp với giáo viên.</p>
 ${answerBox('own',m.change,'Nêu quyết định, căn cứ và điều em sẽ kiểm tra. Nếu trả lời trực tiếp, ghi “Trình bày miệng”.',4)}
 <label for="refCode" class="entry"><b>Mã bài do giáo viên quy ước</b> <span class="support">Có thể bỏ trống. Không ghi họ tên hoặc email.</span></label>
 <input id="refCode" maxlength="32" data-piece="code" data-optional placeholder="Ví dụ M07" autocomplete="off">
 <div class="handover"><b>Nộp cho giáo viên</b><p>Kiểm tra phiếu, tải tệp rồi gửi qua kênh lớp. Website không tự nộp bài. Giáo viên sẽ đọc bài và có thể hỏi thêm.</p>
 <div id="missing" role="status"></div><details><summary>Xem phiếu trước khi tải</summary><pre id="preview"></pre></details>
 <button id="briefSave" class="primary">Tải phiếu sản phẩm (.txt)</button><button id="printWork">In phiếu / Lưu PDF</button>
 <div role="status" id="exportStatus"></div></div></div>
 <div class="moveStage"><button id="prevStep">← Quay lại</button><button id="nextStep" class="primary"></button></div>
 <div class="draftLine"><span id="workState" role="status"></span><button id="eraseWork">Xoá phiếu này</button></div>
 </section>`
}

// Trong bài 12.5, phân loại theo mẫu gần nhất trên một đặc trưng duy nhất.
// Các giá trị đều là mm nguyên. Mẫu kiểm tra không nằm trong tập học.
function experimentUI(){
 return `<section class="measure" hidden><h4>Phân loại bằng bề rộng của vật</h4>
 <p>Máy chỉ biết một số đo tính bằng milimét (mm). Mẫu học gồm bút rộng 7, 9, 11 mm và thước rộng 20, 24, 30 mm. Với vật lạ, máy mượn tên của mẫu có chiều rộng gần nhất. Ví dụ 10 mm gần cả 9 và 11 mm, cả hai đều là bút.</p>
 <div class="ruler" aria-hidden="true">${[7,9,11,20,24,30].map(n=>`<span style="left:${(n-5)*3.45}%">${n}</span>`).join('')}</div>
 <p>Đoán thử xem máy sẽ gọi bút thân to 18 mm là gì. Sau đó chạy thử với bốn vật được giữ riêng.</p>
 <button id="measureRun">Thử với 4 vật mới</button><button id="measureMore" hidden>Thêm mẫu bút 19 mm và thước 12 mm</button>
 <div id="measureOut" aria-live="polite"></div>
 <input type="hidden" data-piece="measure" value="" id="measureLog"></section>
 <div class="offline" hidden><b>Kết quả mẫu soạn sẵn</b><p>Bốn ảnh chưa dùng để dạy máy. Bút chì → Bút, bút lông → Thước, thước gỗ → Thước, thước nhựa → Thước. Mũi tên chỉ kết quả dự đoán.</p></div>
 <div id="imageLog">${answerBox('trial','Nhật kí thử ảnh','Ghi tên công cụ, cách chuẩn bị hai nhóm và cách tách vật thử. Mỗi dòng ghi vật đã thử, nhãn thật, dự đoán, đúng hoặc sai.')}</div>`
}
function displayMeasurements(pass){
 const box=$('#measureOut')
 $('#measureMore').hidden=!pass
 $('#measureLog').value=''
 box.replaceChildren();delete box.dataset.log
 if(!pass)return
 const train=[[7,'Bút'],[9,'Bút'],[11,'Bút'],[20,'Thước'],[24,'Thước'],[30,'Thước']]
 const test=[['Bút chì',8,'Bút'],['Thước gỗ',26,'Thước'],['Bút thân to',18,'Bút'],['Thước hẹp',13,'Thước']]
 let report=[]
 const run=(label)=>{
  let yes=0
  const rows=test.map(([name,n,y])=>{
   const [v,p]=train.reduce((a,b)=>Math.abs(n-b[0])<Math.abs(n-a[0])?b:a)
   if(p===y)yes++
   return [name+' · '+n+' mm',v+' mm',p,p===y?'Đúng':'Sai']
  })
  report.push([label,...rows.map(r=>r.join(' | ')),`Đúng ${yes}/4`].join('\n'))
  return `<h4>${label} · Đúng ${yes}/4</h4>`+illustration(['grid',['Vật thử','Mẫu gần nhất','Máy đoán','Đối chiếu'],...rows])
 }
 let html=run('Mẫu ban đầu')
 if(pass===2){
  train.push([19,'Bút'],[12,'Thước'])
  html+=run('Thêm bút 19 mm và thước 12 mm')+'<p>Em đã xem lỗi của bốn vật để chọn mẫu bổ sung. Thử lại đúng bốn vật cho thấy các lỗi cũ có thay đổi, nhưng em cần vật mới khác để đánh giá khả năng phân loại sau khi sửa.</p>'
 }else html+='<p>Vì sao máy nhầm hai vật cuối? So khoảng cách từ 18 đến 20 với khoảng cách từ 18 đến 11. Thử thêm hai mẫu khác, giữ nguyên bốn vật thử.</p>'
 box.innerHTML=html
 $('#measureLog').value=String(pass)
 box.dataset.log=report.join('\n')
}
function printPortfolio(value){
 const article=document.createElement('article')
 article.id='printOnly'
 article.textContent=value
 document.body.append(article)
 document.body.classList.add('printPortfolio')
 try{window.print()}finally{document.body.classList.remove('printPortfolio');article.remove()}
}
const missingText='[Chưa ghi]'
const fetchValue=id=>document.querySelector(`[data-piece="${id}"]`)?.value.trim()||''
function safeFile(label){return label.normalize('NFC').replace(/[^\p{L}\p{N}_-]/gu,'').slice(0,32)}
function activateWorkshop(k,key){
 const m=missions[k],storeKey=key+'-portfolio-v3'
 const pieces=Array.from(document.querySelectorAll('#missionStart [data-piece]'))
 const stages=[...document.querySelectorAll('.stage')],buttons=[...document.querySelectorAll('[data-stage]')]
 const message=$('#workState'), method=$('#method')
 const isSample=()=>method.value==='Phân tích kết quả mẫu'
 const useLocal=()=>m.experiment && method.value==='Thử bằng số đo trên trang'
 const other=()=>method.value.includes('khác được phép')||method.value==='Trợ lí trên thiết bị chung'
 const entry=id=>fetchValue(id)||missingText
 const getTitle=i=>buttons[i].lastChild.textContent
 let phase=0,logs=Object.create(null),previous=''
 const logFields=pieces.filter(el=>/^(?:r[0-9]+|measure|trial|verify|which|second)$/.test(el.dataset.piece))
 function swapLog(){
  logs[previous]=Object.fromEntries(logFields.map(el=>[el.dataset.piece,el.value]))
  previous=method.value
  logFields.forEach(el=>el.value=logs[previous]?.[el.dataset.piece]||'')
  if(m.experiment)displayMeasurements([1,2].includes(+fetchValue('measure'))?+fetchValue('measure'):0)
  $('#methodNote').textContent=Object.keys(logs).some(k=>k&&k!==previous)?'Mỗi cách có nhật kí riêng. Phiếu nộp chỉ lấy kết quả của cách đang chọn. Lời nhắc vẫn được giữ để em thử lại.':''
 }
 function showMethod(){
  $('#trialWork').hidden=!method.value
  $('#whichTool').hidden=!other()
  document.querySelectorAll('.directOnly,.copyBtn').forEach(n=>n.hidden=isSample())
  document.querySelectorAll('.offline,.sampleMode').forEach(n=>n.hidden=!isSample())
  if(m.experiment){
   $('.measure').hidden=!useLocal()
   $('#imageLog').hidden=useLocal()||!method.value
   $('#imageLog .support').textContent=isSample()?'Từ bốn kết quả mẫu, ghi nhãn thật, dự đoán và đúng hay sai. Em còn thiếu thông tin gì về việc huấn luyện?':'Ghi tên công cụ, cách chuẩn bị hai nhóm và cách tách vật thử. Mỗi dòng ghi vật đã thử, nhãn thật, dự đoán, đúng hoặc sai.'
  }
 }
 function restore(){
  try{
   const state=JSON.parse(localStorage.getItem(storeKey)||'null')
   if(state){
    if(state.logs && typeof state.logs==='object')Object.assign(logs,state.logs)
    pieces.forEach(el=>{let v=state.answers?.[el.dataset.piece];if(typeof v==='string')el.value=v})
    if(Number.isInteger(state.phase)&&state.phase>=0&&state.phase<4)phase=state.phase
   }
   message.textContent=state?'Đã mở lại phiếu trên trình duyệt này.':'Phiếu lưu trên trình duyệt này. Nếu dùng chung máy, hãy xoá phiếu sau khi tải.'
  }catch{message.textContent='Không đọc được bản nháp. Hãy tải phiếu trước khi rời trang.'}
  if(m.experiment)displayMeasurements([1,2].includes(+fetchValue('measure'))?+fetchValue('measure'):0)
 }
 function save(){
  const answers=Object.fromEntries(pieces.map(el=>[el.dataset.piece,el.value]))
  try{
   localStorage.setItem(storeKey,JSON.stringify({phase,answers,logs}))
   message.textContent='Đã lưu trên trình duyệt này. Dùng máy chung, hãy xoá phiếu sau khi tải.'
  }catch{message.textContent='Chưa lưu được trên máy. Hãy tải phiếu trước khi rời trang.'}
 }
 const withSource=i=>!(m.id==='11-5'&&i===1)
 const sent=i=>entry('q'+i)+(withSource(i)?'\nDữ kiện\n'+m.source:'')
 function note(j){
  const lines=[]
  const add=(label,body)=>lines.push(label+'\n'+body)
  if(j===0)add(m.before[0],entry('first'))
  if(j===1){
   add('Cách thực hiện',entry('method')+(other()?' · '+entry('which'):''))
   if(isSample())lines.push('Dùng ví dụ soạn sẵn. Chưa có kết quả thực hành trực tiếp ở lượt này.')
   if(m.experiment)add(useLocal()?'Thử mô hình theo số đo':'Nhật kí thử ảnh',useLocal()?(fetchValue('measure')?$('#measureOut').dataset.log:missingText):entry('trial'))
   m.turns.forEach((_,i)=>{
    add(`Lời nhắc ${i+1}${withSource(i)?' (kèm dữ kiện trên)':' (gửi nối tiếp)'}`,entry('q'+i))
    add(isSample()?'Ghi chép từ ví dụ mẫu':'Kết quả đã ghi',entry('r'+i))
   })
   if(fetchValue('second'))add('So sánh thêm',fetchValue('second'))
   add(m.check[0],entry('verify'))
  }
  if(j===2){
   m.fields.forEach(([label],i)=>{
    const row=m.columns&&document.getElementById(`e-p${i}-0`)
    add(label,row?m.columns.map((c,t)=>`${c} · ${entry('p'+i+'-'+t)}`).join('\n'):entry('p'+i))
   })
   if(fetchValue('extra'))add('Kế hoạch thử thêm',fetchValue('extra'))
  }
  if(j===3)add(m.change,entry('own'))
  return lines.join('\n\n')
 }
 function missing(){
  const skip=id=>id==='which'&&!other()||id==='trial'&&useLocal()||id==='measure'&&!useLocal()
  return stages.flatMap((s,i)=>[...s.querySelectorAll('[data-piece]:not([data-optional])')].some(el=>!skip(el.dataset.piece)&&!el.value.trim())?[`${i+1}. ${getTitle(i)}`]:[])
 }
 function report(){
  const l=lessons[k],gaps=missing()
  return [`AI THPT · ${m.id} · Phiếu sản phẩm`,l[2]+'\n'+l[3],`Mã bài · ${fetchValue('code')||'Không ghi'}`,
   gaps.length?'Còn ô trống ở bước '+gaps.join(', '):'Đã điền các phần chính. Giáo viên xem nội dung để đánh giá.',
   m.title+'\n'+m.source,...['DỰ ĐOÁN CỦA EM','NHẬT KÍ THỬ','SẢN PHẨM','GIẢI THÍCH CÁ NHÂN'].map((v,i)=>(i+1)+'. '+v+'\n'+note(i))].join('\n\n')
 }
 function review(){
  if(phase!==3)return
  const gaps=missing()
  $('#preview').textContent=report()
  $('#missing').textContent=(gaps.length?'Còn ô trống ở bước '+gaps.join(', ')+'. Em vẫn có thể tải bản đang làm.':'Đã điền các phần chính. Hãy đọc lại trước khi nộp.')+(k===0&&isSample()?' Bản mẫu chưa thay được lượt thực hành Gemini cho mã 10.C3.2.':'')
 }
 function switchStep(i,scroll=true){
  phase=i
  stages.forEach((s,j)=>s.hidden=j!==i)
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  $('#prevStep').hidden=!i;$('#nextStep').hidden=i===3
  $('#nextStep').textContent=i===3?'':'Tiếp · '+getTitle(i+1)+' →'
  document.querySelectorAll('[data-recap]').forEach(el=>el.textContent=note(+el.dataset.recap))
  review()
  if(scroll){
   save()
   stages[i].querySelector('h3').focus({preventScroll:true})
   $('.stageRail').scrollIntoView({block:'start'})
  }
 }
 function clear(){
  logs=Object.create(null);previous='';$('#methodNote').textContent=''
  pieces.forEach(el=>el.value='')
  if(m.experiment)displayMeasurements(0)
  showMethod()
  document.querySelectorAll('.workshop details').forEach(el=>el.open=false)
  document.querySelectorAll('[id^=manual]').forEach(el=>{el.hidden=true;el.value=''})
  document.querySelectorAll('[id^=copied],#exportStatus,#preview,#missing').forEach(el=>el.textContent='')
  switchStep(0,false)
  try{localStorage.removeItem(storeKey);message.textContent='Đã xoá phiếu sản phẩm của bài này.'}catch{message.textContent='Hãy kiểm tra dữ liệu trình duyệt. Chưa xác nhận được việc xoá.'}
 }
 restore();previous=method.value;showMethod();switchStep(phase,false)
 pieces.forEach(el=>el.oninput=()=>{
  if(el===method){swapLog();showMethod()}
  $('#exportStatus').textContent=''
  if(el.dataset.piece.startsWith('q')){
   const i=el.dataset.piece.slice(1);$('#manual'+i).hidden=true;$('#copied'+i).textContent=''
  }
  save();review()
 })
 buttons.forEach((b,i)=>b.onclick=()=>switchStep(i))
 $('#nextStep').onclick=()=>switchStep(phase+1)
 $('#prevStep').onclick=()=>switchStep(phase-1)
 document.querySelectorAll('[data-copy]').forEach((b,i)=>b.onclick=async()=>{
  const msg=$('#copied'+i),box=$('#manual'+i)
  if(!fetchValue('q'+i)){msg.textContent='Em viết lời nhắc vào ô trên trước nhé.';$('#e-q'+i).focus();return}
  const value=sent(i)
  try{await navigator.clipboard.writeText(value);msg.textContent='Đã sao chép. Dán vào công cụ sau khi kiểm tra tài khoản.'}
  catch{box.hidden=false;box.value=value;box.select();msg.textContent='Trình duyệt chưa cho sao chép tự động. Sao chép phần được chọn bên dưới.'}
 })
 if(m.experiment){
  $('#measureRun').onclick=()=>{displayMeasurements(1);save()}
  $('#measureMore').onclick=()=>{displayMeasurements(2);save()}
 }
 $('#briefSave').onclick=()=>{
  const id=safeFile(fetchValue('code'))
  downloadWork([report()],key+'-san-pham'+(id?'-'+id:''))
  $('#exportStatus').textContent='Hãy kiểm tra tệp trong mục tải xuống. Em cần gửi tệp cho giáo viên qua kênh lớp.'
 }
 $('#printWork').onclick=()=>printPortfolio(report())
 $('#eraseWork').onclick=()=>{if(confirm('Xoá bốn bước của phiếu này trên trình duyệt? Phần luyện thêm vẫn được giữ.'))clear()}
 return {report,clear}
}

// Chỉ giữ tệp giáo viên mở trong bộ nhớ tab, không dùng localStorage cho nhận xét.
const markingSessions = new Map()
function blankMark(m,ref='',text='',name=''){
 return {ref,text,name,marks:m.criteria.map(()=>({level:'',remark:''}))}
}
function teacherPage(){
 const id=location.hash.split('/')[1]
 const k=missions.findIndex(m=>m.id===id)
 const menu=missions.map((m,i)=>`<a href="#danh-gia/${m.id}" class="row">
 <b>${m.id.replace('-',' · ')}</b><strong>${m.product}<span class="preview">${lessons[i][3]} · ${m.title}</span></strong>→</a>`).join('')
 document.title='Đánh giá theo minh chứng · AI THPT'
 document.querySelectorAll('nav a').forEach(a=>a.classList.remove('on'))
 scrollTo(0,0)
 if(k<0){
  main.innerHTML=`<article class="book marking"><a href="#">← Về trang chủ</a><div class="intro"><small>Dành cho giáo viên</small><h1>Đánh giá qua bài làm</h1>
  <p>Chọn một bài để xem tiêu chí, mở các tệp sản phẩm và ghi nhận xét theo từng mã. Có thể dùng phiếu với cả bài trên giấy hoặc câu trả lời miệng.</p></div>
  <div class="levelKey">${['Làm đúng nhiệm vụ cốt lõi','Giải thích bằng dữ kiện','Tự điều chỉnh khi tình huống đổi'].map((s,j)=>`<div><b>${levels[j]}</b>${s}</div>`).join('')}</div>
  <details><summary>Cách lấy minh chứng cá nhân khi cho phép dùng AI</summary>
  <ol class="steps"><li>Để từng em ghi dự đoán trước khi trao đổi nhóm. Lớp 10 và 11 chỉ dùng Gemini do trường quản lí. Lớp 12 chọn công cụ được phép, một công cụ phù hợp là đủ.</li>
  <li>Đối chiếu sản phẩm với lời nhắc, một trích đoạn kết quả và quyết định giữ hoặc sửa. Với bài làm nhóm, hỏi từng em về phần mình phụ trách.</li>
  <li>Đổi một dữ kiện và mời học sinh tự trả lời bằng lời hoặc chữ. Khi cần, dùng câu hỏi khác cùng dạng. Không suy đoán việc sao chép từ văn phong.</li>
  <li>Ghi mức cao nhất có đủ bằng chứng, kèm một việc có thể làm tiếp. Nếu thiếu bằng chứng, hẹn một lượt bổ sung. Không cộng điểm cho số công cụ, trả phí, trình bày đẹp hoặc lỗi do dịch vụ bị khoá.</li></ol></details>
  <p class="muted">Ba mức dùng để phản hồi trong bộ bài học này. Không quy đổi điểm, không thay thế quy định đánh giá của nhà trường. Đây là trang công khai, không lưu danh sách lớp trên máy chủ.</p>
  ${menu}
  <p class="sourceRef">Đối chiếu bảng phân công Tin học, tài liệu tập huấn THPT và Version 4 mục 7.3, bảng 7.23–7.24. Cách dùng sản phẩm, nhật kí và trao đổi cá nhân tham khảo Sổ tay ứng dụng AI của RMIT, mục 3.8, tr. 75–76.</p>
  <p class="sourceRef">${docLink('https://support.google.com/edu/classroom/answer/11081157?p=under_18_access','Quyền truy cập do trường quản lí')} · ${docLink('https://openai.com/vi-VN/policies/row-terms-of-use/','Điều khoản ChatGPT cá nhân')}</p></article>`
  return
 }
 const m=missions[k],l=lessons[k]
 if(!markingSessions.has(id))markingSessions.set(id,{rows:[blankMark(m)],selected:0})
 const session=markingSessions.get(id),rows=session.rows
 main.innerHTML=`<article class="book marking"><a href="#danh-gia">← Chọn bài khác</a>
 <div class="intro"><small>Giáo viên · Lớp ${l[0]} / Bài ${l[1]}</small><h1>${m.product}</h1>
 <p>${l[5]}</p><a href="${path(l)}/thuc-hanh">Mở nhiệm vụ của học sinh →</a></div>
 <button id="blankSheet">In phiếu giao việc</button><button id="blankRubric">In bảng tiêu chí</button>
 <div class="reminder"><b>Trước khi xếp mức</b><p>Đọc sản phẩm và dấu vết thử, rồi nghe hoặc đọc lời giải thích cá nhân. Chỉ chọn mức cao nhất đã có đủ bằng chứng cho từng mã. Không lấy trung bình.</p>
 ${k===0?'<p>Với 10.C3.2 cần quan sát hoặc ghi nhận lượt đặt lời nhắc thực tế. Khi chỉ có kết quả mẫu, hãy cho thực hành bổ sung trước khi kết luận.</p>':''}
 ${k===2?'<p>Chấm cách xác định hai kĩ thuật prompt. Việc kể tên các công nghệ AI khác chỉ dùng để luyện thêm.</p>':''}
 ${k===6?'<p>Trọng tâm là tên, công dụng và khả năng lựa chọn công cụ. Không bắt buộc tự lập trình, huấn luyện mô hình ảnh hoặc tính đúng tỉ lệ để xác nhận mã này.</p>':''}</div>
 <details><summary>Đề bài và tình huống đổi dữ kiện</summary><p>${m.source}</p><p><b>Cá nhân</b> · ${m.change}</p></details>
 <details><summary>Minh hoạ ba mức bằng tình huống khác</summary><p class="muted">Ví dụ dưới đây dùng dữ kiện khác nhiệm vụ nộp bài để minh hoạ sự khác nhau trong lập luận. Cần đọc cả sản phẩm trước khi ghi mức cho từng mã.</p>
 ${m.sample.map((s,i)=>`<p><b>${levels[i]}</b> · “${s}”</p>`).join('')}</details>
 <details><summary>Hỏi thêm để kiểm tra việc tự vận dụng</summary><p>${m.probe[0]}</p><p><b>Dấu hiệu cần nghe</b> · ${m.probe[1]}</p></details>
 <section class="teacherFiles"><h2>Đọc bài và nhận xét</h2>
 <label><b>Chọn một hoặc nhiều phiếu .txt của bài này</b><input id="studentFiles" type="file" accept=".txt,text/plain" multiple></label>
 <p class="muted">Tệp mở tại máy. Có thể bỏ qua nếu dùng bài giấy. Nhận xét chỉ giữ trong bộ nhớ của thẻ này. Tải bảng trước khi làm mới hoặc đóng trang.</p>
 <div id="fileStatus" role="status"></div>
 <label><b>Bài đang xem</b><select id="pickFile"></select></label>
 <button id="addRow">Thêm phiếu trống</button><span id="markedTotal" role="status"></span>
 <label class="entry"><b>Mã bài cá nhân</b><input maxlength="60" id="studentRef" autocomplete="off" placeholder="Ví dụ M07"></label>
 <pre class="studentWork" tabindex="0" hidden></pre><div id="caution" role="status"></div></section>
 <form id="marks" autocomplete="off">${rubric(k,true)}</form>
 <div class="handover"><p id="result" role="status"></p>
 <button class="primary" id="teacherNote">Tải nhận xét cá nhân</button>
 <button id="teacherCSV">Tải bảng cả lớp (.csv)</button>
 <button id="teacherPrint">In phiếu nhận xét</button>
 <button id="teacherReset">Xoá phiên của bài này</button>
 <p class="muted">Bảng chỉ gồm mã bài, mức và nhận xét cho từng yêu cầu. Hãy lưu tệp ở nơi nhà trường cho phép. Website không gửi nhận xét tới học sinh.</p></div></article>`
 $('#blankRubric').onclick=()=>printPortfolio([
  `TIÊU CHÍ · LỚP ${l[0]} · BÀI ${l[1]}`,l[2],m.product,
  'Mã cá nhân .............................................',
  'Chọn mức cao nhất đã có đủ minh chứng. Mức sau bao gồm yêu cầu của mức trước.',
  ...m.criteria.map(([code,label,evidence,...desc])=>[code+' · '+label,'Xem '+evidence.toLowerCase(),...levels.map((v,j)=>'□ '+v+' · '+desc[j]),'□ Cần bổ sung minh chứng · '+desc[3],'Nhận xét ..............................................................................'].join('\n')),
  'Tình huống cá nhân · '+m.change
 ].join('\n\n'))
 $('#blankSheet').onclick=()=>printPortfolio([
  `LỚP ${l[0]} · BÀI ${l[1]} · ${l[3]}`,m.title,'Mã cá nhân .............................................',m.source,
  '1. Tự dự đoán\n'+m.before.join(' '),
  '2. Thử công cụ\n'+accessLine(l[0])+' '+m.aim,...m.turns.map(([ask,,out],i)=>`Lượt ${i+1} · ${ask} ${out}`),
  ...(m.experiment?['Nếu chưa thử được, phân tích bốn dự đoán mẫu sau và ghi rõ nguồn. Bút chì → Bút, bút lông → Thước, thước gỗ → Thước, thước nhựa → Thước.']:[]),
  'Ghi tên công cụ, phần đã thử và kết quả. '+m.check.join(' '),
  '3. '+m.product+'\n'+(m.columns?'Các cột gồm '+m.columns.join(' | ')+'\n':'')+m.fields.map(f=>f.join(' · ')).join('\n'),
  '4. Tự giải thích, không dùng AI\n'+m.change,'Trả lời trong vở hoặc trên giấy riêng. Chỉ dùng dữ liệu giả định của đề.'
 ].join('\n\n'))
 const picker=$('#pickFile'),form=$('#marks'),ref=$('#studentRef'),content=$('.studentWork')
 form.onsubmit=e=>e.preventDefault()
 const item=()=>rows[session.selected]
 function labels(){
  picker.replaceChildren()
  rows.forEach((r,i)=>{
   const mark=r.marks.every(v=>v.level)?' · Đã ghi':''
   picker.add(new Option(`${i+1}. ${r.ref||r.name||'Phiếu trống'}${mark}`,String(i)))
  })
  picker.value=String(session.selected)
  $('#markedTotal').textContent=`Đã ghi đủ mã cho ${rows.filter(r=>r.marks.every(v=>v.level)).length}/${rows.length} phiếu`
  $('#result').textContent=item().marks.map((v,j)=>m.criteria[j][0]+' · '+(v.level||'Chưa ghi')).join('   /   ')
 }
 function loadRow(n){
  session.selected=n;labels()
  const r=item()
  ref.value=r.ref
  content.hidden=!r.text;content.textContent=r.text
  content.scrollTop=0
  $('#caution').textContent=r.text.includes('Phân tích kết quả mẫu')?'Phiếu này dùng dữ liệu mẫu. Xác minh riêng những thao tác thực hành cần quan sát.':r.text.includes('[Chưa ghi]')?'Còn phần chưa ghi. Có thể hỏi thêm trước khi chọn mức.':''
  r.marks.forEach((v,j)=>{
   form.querySelectorAll(`[name="mark${j}"]`).forEach(x=>x.checked=v.level===x.value)
   $('#remark'+j).value=v.remark
  })
 }
 function capture(){
  item().ref=ref.value.trim()
  item().marks.forEach((v,j)=>{
   v.level=form.querySelector(`[name="mark${j}"]:checked`)?.value||''
   v.remark=$('#remark'+j).value
  })
  labels()
 }
 ref.oninput=form.oninput=capture
 picker.onchange=()=>loadRow(+picker.value)
 $('#addRow').onclick=()=>{rows.push(blankMark(m));loadRow(rows.length-1);ref.focus()}
 const empty=r=>!r.text&&!r.ref&&r.marks.every(v=>!v.level&&!v.remark)
 $('#studentFiles').onchange=async e=>{
  const files=Array.from(e.target.files),status=$('#fileStatus')
  const accepted=[],skipped=[]
  for(const f of files){
   try{
    if(f.size>2*1024*1024||!f.name.toLowerCase().endsWith('.txt')){skipped.push(f.name);continue}
    const body=(await f.text()).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
    if(!body.startsWith(`AI THPT · ${id} · Phiếu sản phẩm\n`)||rows.concat(accepted).some(r=>r.text===body&&r.name===f.name)){skipped.push(f.name);continue}
    const tag=body.match(/^Mã bài · ([^\n]+)/m)?.[1]||''
    accepted.push(blankMark(m,tag==='Không ghi'?'':tag.slice(0,60),body,f.name))
   }catch{skipped.push(f.name)}
  }
  if(!status.isConnected)return
  if(accepted.length){
   if(rows.length===1&&empty(rows[0]))rows.length=0
   const first=rows.length;rows.push(...accepted);loadRow(first)
  }
  status.textContent=`Đã mở ${accepted.length} phiếu.`+(skipped.length?' Bỏ qua tệp khác bài, trùng, trên 2 MB hoặc sai định dạng · '+skipped.join(', '):'')
  e.target.value=''
 }
 function teacherText(){
  const r=item()
  return [`AI THPT · Nhận xét lớp ${l[0]} bài ${l[1]}`,l[2],`Mã bài · ${r.ref||'Chưa ghi'}`,
   ...r.marks.map(({level,remark},j)=>{
    const c=m.criteria[j],at=levels.indexOf(level)
    return [c[0]+' · '+c[1]+' · '+(level||'Chưa ghi'),at>=0?c[3+at]:level?c[6]:'',remark.trim()].filter(Boolean).join('\n')
   })].join('\n\n')
 }
 $('#teacherNote').onclick=()=>downloadWork([teacherText()],'nhan-xet-'+id+'-'+(safeFile(item().ref)||(session.selected+1)))
 $('#teacherPrint').onclick=()=>printPortfolio(teacherText())
 $('#teacherReset').onclick=()=>{
  if(confirm('Xoá toàn bộ phiếu và nhận xét của bài này trong thẻ đang mở? Tệp đã tải vẫn được giữ.')){
   rows.splice(0,rows.length,blankMark(m));loadRow(0);$('#fileStatus').textContent='Đã xoá phiên nhận xét của bài này.'
  }
 }
 $('#teacherCSV').onclick=()=>{
  const header=['Lớp','Bài','Mã bài',...m.criteria.flatMap(([code])=>[code,'Nhận xét '+code])]
  const body=rows.filter(r=>!empty(r)).map(r=>[l[0],l[1],r.ref,...r.marks.flatMap(v=>[v.level||'Chưa ghi',v.remark])])
  const cell=x=>{
   let v=String(x).replace(/[\u0000-\u001f]+/g,' ').trim()
   if(/^[=+\-@＝＋－＠]/u.test(v))v="'"+v
   return '"'+v.replaceAll('"','""')+'"'
  }
  const text=[header,...body].map(row=>row.map(cell).join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='nhan-xet-'+id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
 }
 loadRow(session.selected)
}
