(()=>{
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const letters=['A','B','C','D'];
  const MASTERY=80, DEVELOPING=60, RECOVERY_TARGET=2;
  const COGNITIVE_LEVELS=['Nhận biết','Thông hiểu','Vận dụng','Vận dụng cao'];
  let grade=Number(localStorage.getItem('review_active_grade'))||0;
  let course=null,state=null,profile=STORE.loadProfile(),quiz=null,timerHandle=null;
  let syncBusy=false,syncReady=false,syncKey="",oldResultCount142=0,beginBusy=false;

  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const topicBy=id=>course.topics.find(t=>t.id===Number(id));
  const lessonBy=id=>course.lessons.find(l=>l.id===Number(id));
  const questionsForLesson=id=>course.questions.filter(q=>q.lessonId===Number(id));
  const questionsForTopic=id=>course.questions.filter(q=>q.topicId===Number(id));
  const classesForGrade=g=>[...((window.SCHOOL_CLASSES||{})[Number(g)]||[])];
  const normalizeClassName=s=>String(s||'').trim().toUpperCase();
  const validClassForGrade=(className,g)=>classesForGrade(g).includes(normalizeClassName(className));
  const rosterForClass=(g,className)=>[...((((window.STUDENT_ROSTER||{})[Number(g)]||{})[normalizeClassName(className)]||[]))];
  const profileGrade=p=>{const x=Number(p?.grade);if(x)return x;const m=normalizeClassName(p?.className).match(/^(\d+)/);return m?Number(m[1]):0;};
  const profileMatchesGrade=(p,g)=>profileGrade(p)===Number(g)&&validClassForGrade(p?.className,g);
  function validStudentProfile(p,g){
    if(!p||!String(p.name||'').trim()||!profileMatchesGrade(p,g))return false;
    const roster=rosterForClass(g,p.className);
    if(!roster.length)return true;
    const listed=!!roster.find(x=>x.id===p.studentId&&x.name===p.name);
    const authed=!!String(p.authToken||'')&&Number(p.authExpiresAt||0)>Date.now();
    return listed&&authed;
  }
  function rosterProtected(g=grade,className=profile?.className){return rosterForClass(Number(g),className).length>0;}
  function hashText(text){let h=2166136261;for(const ch of String(text||'')){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
  function manualStudentId(g,className,name,code){
    const cleanCode=String(code||'').trim().replace(/\s+/g,'-');
    return `${normalizeClassName(className)}-${cleanCode?`M${cleanCode}`:`N${hashText(String(name||'').trim().toLowerCase())}`}`;
  }
  function populateGradeSelect(){
    const sel=$('#gateGrade');if(!sel)return;
    const g=COURSES[grade]?grade:(profileGrade(profile)||10);
    sel.value=String(COURSES[g]?g:10);
  }
  function populateClassSelect(g=grade){
    g=Number(g);
    const sel=$('#gateClass');if(!sel||!COURSES[g])return;
    const classes=classesForGrade(g),current=profileMatchesGrade(profile,g)?normalizeClassName(profile.className):'';
    sel.innerHTML=`<option value="">-- Chọn lớp khối ${g} --</option>`+classes.map(c=>`<option value="${c}">${c}</option>`).join('');
    sel.value=classes.includes(current)?current:'';
    const hint=$('#gateClassHint');if(hint)hint.textContent=g===10?'Chọn một trong 4 lớp khối 10 để tải đúng danh sách học sinh.':`Khối ${g}: ${classes.join(', ')}.`;
  }
  function populateStudentSelect(g=grade,className=''){
    g=Number(g);className=normalizeClassName(className||$('#gateClass')?.value);
    const group=((window.STUDENT_ROSTER||{})[g]||{}),gradeHasRoster=Object.keys(group).length>0;
    const roster=rosterForClass(g,className),rosterWrap=$('#gateRosterWrap'),manualWrap=$('#gateManualWrap'),sel=$('#gateStudent'),hint=$('#gateStudentHint');
    if(gradeHasRoster){
      if(rosterWrap)rosterWrap.hidden=false;if(manualWrap)manualWrap.hidden=true;
      const counts=new Map();roster.forEach(x=>counts.set(x.name,(counts.get(x.name)||0)+1));
      if(sel){
        sel.innerHTML=(className?'<option value="">-- Chọn đúng họ và tên --</option>':'<option value="">-- Chọn lớp trước --</option>')+roster.map((st,i)=>`<option value="${esc(st.id)}">${esc(st.name)}${counts.get(st.name)>1?` · STT ${i+1}`:''}</option>`).join('');
        let selected='';
        if(profileMatchesGrade(profile,g)&&normalizeClassName(profile.className)===className){
          if(roster.some(x=>x.id===profile.studentId))selected=profile.studentId;
          else if(profile.name){const matches=roster.filter(x=>x.name===profile.name);if(matches.length===1)selected=matches[0].id;}
        }
        sel.value=selected;
      }
      if($('#gateAccessCode'))$('#gateAccessCode').value='';
      if(hint)hint.textContent=className?`Lớp ${className}: ${roster.length} học sinh. Chọn đúng tên và nhập mã truy cập 6 số do giáo viên cấp.`:'Chọn lớp trước, danh sách họ tên sẽ tự động xuất hiện.';
    }else{
      if(rosterWrap)rosterWrap.hidden=true;if(manualWrap)manualWrap.hidden=false;
      const same=profileMatchesGrade(profile,g)&&normalizeClassName(profile.className)===className;
      if($('#gateName'))$('#gateName').value=same?(profile.name||''):'';
      if($('#gateCode'))$('#gateCode').value=same?(profile.studentCode||''):'';
    }
  }
  function loadStateForProfile(g=grade,p=profile,opts={}){
    return validStudentProfile(p,g)?STORE.load(g,p.studentId||'',opts):STORE.defaults();
  }

  function selectGrade(g){
    if(quiz&&!quiz.submitted){alert('Hãy nộp bài trước khi đổi khối.');return;}
    if(syncBusy||beginBusy){alert('Hệ thống đang đồng bộ. Vui lòng thử lại sau.');return;}
    grade=Number(g);course=COURSES[grade];if(!course)return;
    localStorage.setItem('review_active_grade',grade);state=loadStateForProfile(grade,profile);
    applyTheme();renderShell();hideCourseGate();showStudentGate(false);show('home');initSync142();
  }
  function showCourseGate(){if(syncBusy||beginBusy||(quiz&&!quiz.submitted)){alert('Hãy hoàn tất lượt làm hoặc đồng bộ trước khi đổi khối.');return;}const x=$('#courseGate');x.classList.add('show');x.setAttribute('aria-hidden','false');document.body.classList.add('gate-open');}
  function hideCourseGate(){const x=$('#courseGate');x.classList.remove('show');x.setAttribute('aria-hidden','true');document.body.classList.remove('gate-open');}
  function showStudentGate(force=false){
    if(force&&(syncBusy||beginBusy||(quiz&&!quiz.submitted))){alert('Hãy hoàn tất lượt làm hoặc đồng bộ trước khi đổi học sinh.');return;}
    if(!course)return;const missing=!validStudentProfile(profile,grade),x=$('#studentGate');
    if(!force&&!missing){x.classList.remove('show');x.setAttribute('aria-hidden','true');document.body.classList.remove('gate-open');updateStudentBadge();return;}
    populateGradeSelect();populateClassSelect(Number($('#gateGrade').value)||grade);populateStudentSelect(Number($('#gateGrade').value)||grade,$('#gateClass').value);$('#gateError').textContent='';
    x.classList.add('show');x.setAttribute('aria-hidden','false');document.body.classList.add('gate-open');
  }
  async function saveProfile(){
    if(syncBusy||beginBusy||(quiz&&!quiz.submitted))return;
    const selectedGrade=Number($('#gateGrade').value),className=normalizeClassName($('#gateClass').value);
    if(!COURSES[selectedGrade]){$('#gateError').textContent='Vui lòng chọn Khối 10 hoặc Khối 11.';return;}
    if(!className){$('#gateError').textContent='Vui lòng chọn lớp.';return;}
    if(!validClassForGrade(className,selectedGrade)){$('#gateError').textContent=`Vui lòng chọn đúng lớp thuộc khối ${selectedGrade}.`;return;}
    const roster=rosterForClass(selectedGrade,className);let nextProfile;
    const saveBtn=$('#gateSaveBtn');
    if(roster.length){
      const studentId=String($('#gateStudent')?.value||'');const student=roster.find(x=>x.id===studentId);
      if(!student){$('#gateError').textContent='Vui lòng chọn đúng họ và tên trong danh sách lớp.';return;}
      const accessCode=String($('#gateAccessCode')?.value||'').trim();
      if(!/^\d{6}$/.test(accessCode)){$('#gateError').textContent='Vui lòng nhập mã truy cập gồm đúng 6 chữ số do giáo viên cấp.';return;}
      if(!configured()){$('#gateError').textContent='Website chưa kết nối Apps Script nên chưa thể xác thực mã truy cập.';return;}
      saveBtn.disabled=true;const oldText=saveBtn.textContent;saveBtn.textContent='Đang xác thực...';$('#gateError').textContent='';
      try{
        const auth=await apiGet('auth',{grade:String(selectedGrade),className,studentId,accessCode});
        if(!auth?.ok){$('#gateError').textContent=auth?.message||'Không xác thực được học sinh.';return;}
        nextProfile={grade:selectedGrade,name:student.name,className,studentCode:student.id,studentId:student.id,authToken:String(auth.token||''),authExpiresAt:Number(auth.expiresAt||0)};
      }catch(err){
        $('#gateError').textContent='Không kết nối được hệ thống xác thực. Vui lòng thử lại hoặc báo giáo viên.';return;
      }finally{saveBtn.disabled=false;saveBtn.textContent=oldText;}
    }else{
      const name=String($('#gateName')?.value||'').trim(),studentCode=String($('#gateCode')?.value||'').trim();
      if(!name){$('#gateError').textContent='Vui lòng nhập họ và tên.';return;}
      nextProfile={grade:selectedGrade,name,className,studentCode,studentId:manualStudentId(selectedGrade,className,name,studentCode),authToken:'',authExpiresAt:0};
    }
    const oldProfile=STORE.loadProfile();
    const migrateLegacy=!oldProfile.studentId&&String(oldProfile.name||'').trim()===nextProfile.name&&normalizeClassName(oldProfile.className)===className;
    grade=selectedGrade;course=COURSES[grade];localStorage.setItem('review_active_grade',grade);profile=nextProfile;STORE.saveProfile(profile);state=STORE.load(grade,profile.studentId,{migrateLegacy});
    applyTheme();hideCourseGate();showStudentGate(false);renderShell();show('home');initSync142();
  }
  function updateStudentBadge(){const b=$('#studentBadge');b.textContent=validStudentProfile(profile,grade)?`👤 ${profile.name} · ${profile.className}`:'👤 Chưa chọn học sinh';}
  function save(){STORE.save(grade,state,profile.studentId||'');renderStats();renderHomeInsights();renderHomeDashboardPanels();}
  function applyTheme(){document.documentElement.dataset.theme=state?.theme==='dark'?'dark':'light';if($('#themeBtn'))$('#themeBtn').textContent=state?.theme==='dark'?'☀️':'🌙';}

  function lessonStat(id){return state.lessonStats?.[id]||null;}
  function lessonStatus(id){
    const s=lessonStat(id);
    if(s&&Number.isFinite(s.bestPct)){
      if(s.bestPct>=MASTERY)return {key:'master',label:'Thành thạo',icon:'✓',pct:s.bestPct};
      if(s.bestPct>=DEVELOPING)return {key:'learning',label:'Đang củng cố',icon:'↗',pct:s.bestPct};
      return {key:'weak',label:'Cần ôn lại',icon:'!',pct:s.bestPct};
    }
    if(state.completedLessons.includes(Number(id)))return {key:'legacy',label:'Đã học trước v12',icon:'•',pct:null};
    return {key:'new',label:'Chưa đánh giá',icon:'○',pct:null};
  }
  function masteredLessons(){return course.lessons.filter(l=>lessonStatus(l.id).key==='master').length;}
  function overallAccuracy(){return state.attempted?Math.round(state.correct/state.attempted*100):0;}
  function levelPerformance(){
    return COGNITIVE_LEVELS.map(level=>{const x=state.levelStats?.[level]||{right:0,total:0};return {level,right:x.right||0,total:x.total||0,pct:x.total?Math.round(x.right/x.total*100):null};});
  }
  function validLevelRows(rows,minTotal=1){return rows.filter(x=>x.total>=minTotal&&x.pct!==null);}
  function extremeLevels(rows,kind='max',minTotal=1){
    const valid=validLevelRows(rows,minTotal);if(!valid.length)return [];
    const target=kind==='min'?Math.min(...valid.map(x=>x.pct)):Math.max(...valid.map(x=>x.pct));
    return valid.filter(x=>x.pct===target);
  }
  function joinLevelNames(rows){
    const names=rows.map(x=>x.level);if(names.length<=1)return names[0]||'';if(names.length===2)return `${names[0]} và ${names[1]}`;return `${names.slice(0,-1).join(', ')} và ${names[names.length-1]}`;
  }
  function weakLevel(){return extremeLevels(levelPerformance(),'min',2)[0]||null;}
  function strongLevels(){return extremeLevels(levelPerformance(),'max',2);}
  function wrongCountForLesson(id){return course.questions.filter(q=>q.lessonId===Number(id)&&state.wrongIds.includes(q.id)).length;}
  function recommendedLesson(){
    const tried=course.lessons.map(l=>({l,s:lessonStatus(l.id),wrong:wrongCountForLesson(l.id)})).filter(x=>x.s.key!=='master');
    if(!tried.length)return course.lessons[0]||null;
    tried.sort((a,b)=>{
      const ap=a.s.pct===null?75:a.s.pct,bp=b.s.pct===null?75:b.s.pct;
      if(a.wrong!==b.wrong)return b.wrong-a.wrong;
      if(ap!==bp)return ap-bp;
      return a.l.id-b.l.id;
    });
    return tried[0].l;
  }
  function masteryLabel(){
    const acc=overallAccuracy(),m=masteredLessons();
    if(!state.attempted)return {text:'Chưa có dữ liệu',cls:'neutral'};
    if(acc>=85&&m>=Math.max(2,Math.floor(course.lessons.length*.25)))return {text:'Tiến bộ tốt',cls:'master'};
    if(acc>=65)return {text:'Đang tiến bộ',cls:'learning'};
    return {text:'Cần củng cố',cls:'weak'};
  }

  function renderShell(){
    $('#courseBadge').textContent=grade;$('#brandTitle').textContent='ÔN TẬP TIN HỌC 10 & 11';$('#brandSub').textContent='Học theo năng lực – ôn đúng phần cần học';
    $('#heroEyebrow').textContent=`TIN HỌC ${grade} · KẾT NỐI TRI THỨC VỚI CUỘC SỐNG`;
    $('#heroTitle').innerHTML=`<span class="hero-line-dark">KHÁM PHÁ THẾ GIỚI</span><span class="hero-line-dark">TIN HỌC –</span><span class="hero-line-gradient hero-line-gradient-a">HỌC ĐÚNG PHẦN</span><span class="hero-line-gradient hero-line-gradient-b">CẦN CỦNG CỐ</span>`;
    $('#heroText').textContent=`Ôn tập theo chủ đề, luyện theo mức độ, phân tích kết quả và gợi ý cá nhân hóa. Khối ${grade}: ${course.topics.length} chủ đề · ${course.lessons.length} bài học · ${course.questions.length} câu hỏi.`;
    $('#courseNote').textContent=course.note||'';$('#footerCourse').textContent=`Website ôn tập Tin học ${grade}`;
    $$('[data-switch-side]').forEach(b=>b.classList.toggle('active',String(b.dataset.switchSide)===String(grade)));
    $('#topicHeading').textContent=`${course.topics.length} chủ đề · ${course.lessons.length} bài học`;
    $('#lessonHeading').textContent=`Tin học ${grade} · ${course.lessons.length} bài học`;
    renderCourseCards();renderStats();renderHomeInsights();renderHomeDashboardPanels();renderTopics();renderLessonsAll();renderPractice();renderFlashcards();renderGuide();updateStudentBadge();
  }
  function gradeProgress(g){
    const c=COURSES[g],st=STORE.load(g,profile.studentId||''),done=c.lessons.filter(l=>{
      const x=st.lessonStats?.[l.id];return (x&&Number.isFinite(x.bestPct)&&x.bestPct>=MASTERY)||(st.completedLessons||[]).includes(Number(l.id));
    }).length;
    return {done,pct:c.lessons.length?Math.round(done/c.lessons.length*100):0,attempted:st.attempted||0};
  }
  function renderCourseCards(){
    const root=$('#homeCourseCards');if(!root)return;
    root.innerHTML=[10,11].map(g=>{const c=COURSES[g],gp=gradeProgress(g),img=g===10?'course10-ref.png':'course11-ref.png';return `
      <article class="course-card-v126 grade-${g} ${g===grade?'active':''}">
        <div class="course-card-copy">
          <span class="course-kicker">KHÓA HỌC</span><h2>TIN HỌC ${g}</h2>
          <p>${g===10?'Nền tảng vững chắc · ôn đúng kiến thức trọng tâm':'Củng cố kiến thức · luyện kỹ năng và chinh phục dạng bài khó'}</p>
          <div class="course-progress-label"><span>Tiến độ của em</span><b>${gp.pct}%</b></div>
          <div class="course-progress"><span style="width:${gp.pct}%"></span></div>
          <button class="course-continue" data-switch="${g}">${g===grade?'Tiếp tục học':'Học lớp '+g} <b>→</b></button>
        </div>
        <div class="course-art course-art-v127"><div class="course-code">&lt;/&gt;</div><img src="${img}" alt="Học sinh ôn tập Tin học ${g}"><span class="course-note-hand">${g===10?'Bắt đầu từ hôm nay!':'Kiến thức vững vàng!'}</span></div>
      </article>`}).join('');
    root.querySelectorAll('[data-switch]').forEach(b=>b.onclick=()=>selectGrade(b.dataset.switch));
  }
  function renderStats(){
    if(!course||!state)return;
    const mastered=masteredLessons(),pct=Math.round(mastered/course.lessons.length*100),acc=overallAccuracy(),label=masteryLabel();
    $('#statMastered').textContent=mastered;$('#statAttempted').textContent=state.attempted;$('#statAccuracy').textContent=acc+'%';$('#statProgress').textContent=pct+'%';
    $('#progressText').textContent=`${mastered}/${course.lessons.length} bài thành thạo`;$('#progressBar').style.width=pct+'%';
    const badge=$('#masteryBadge');badge.textContent=label.text;badge.className=`mastery-badge ${label.cls} overview-badge-v126`;
  }
  function renderHomeInsights(){
    if(!course||!state)return;
    const root=$('#homeInsights'),rec=recommendedLesson(),weak=weakLevel(),hasPre=state.diagnosticHistory.some(x=>x.phase==='pre');
    $('#homeGreeting').innerHTML=profile.name?`<b>Xin chào ${esc(profile.name)} 👋</b><span>${esc(profile.className)} · Khối ${grade}</span>`:'<b>Sẵn sàng bắt đầu hành trình ôn tập?</b>';
    const recStatus=rec?lessonStatus(rec.id):null;
    root.innerHTML=`
      <button class="personal-row" ${rec?`data-home-lesson="${rec.id}"`:''}><span class="personal-ico blue">▣</span><span><b>${rec?`Nên ôn Bài ${rec.id}. ${esc(rec.title)}`:'Bắt đầu một bài học'}</b><small>${recStatus?.key==='weak'?'Bài này đang ở mức Cần ôn lại':recStatus?.key==='learning'?'Em đang ở mức Đang củng cố':'Gợi ý dựa trên tiến độ học tập'}</small></span><i>›</i></button>
      <button class="personal-row" id="homeAdaptiveLink"><span class="personal-ico orange">◎</span><span><b>${weak?`Luyện thêm mức ${esc(weak.level)}`:'Luyện theo gợi ý cá nhân'}</b><small>${weak?`Mức hiện tại: ${weak.pct}%`:'Hệ thống sẽ chọn phần cần ưu tiên'}</small></span><i>›</i></button>
      <button class="personal-row" id="homeDiagnosticLink"><span class="personal-ico green">✓</span><span><b>${hasPre?'Đánh giá lại sau ôn tập':'Đánh giá năng lực đầu vào'}</b><small>15 câu · 15 phút · theo dõi tiến bộ</small></span><i>›</i></button>
      <button class="personal-row" id="homeWrongLink"><span class="personal-ico purple">↺</span><span><b>Xem lại các câu sai cần củng cố</b><small>${state.wrongIds.length?`${state.wrongIds.length} câu đang cần ôn lại`:'Hiện chưa có câu sai cần củng cố'}</small></span><i>›</i></button>`;
    root.querySelectorAll('[data-home-lesson]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.homeLesson));
    $('#homeAdaptiveLink').onclick=startAdaptive;$('#homeDiagnosticLink').onclick=startDiagnostic;$('#homeWrongLink').onclick=renderWrong;
  }
  function renderHomeDashboardPanels(){
    if(!course||!state)return;
    const featured=$('#homeFeaturedLessons'),wrong=$('#homeWrongList'),levels=$('#homeLevelAnalysis');
    if(featured){
      const rec=recommendedLesson(),items=[],seen=new Set();
      [rec,...course.lessons].filter(Boolean).forEach(l=>{if(items.length<4&&!seen.has(l.id)){seen.add(l.id);items.push(l)}});
      featured.innerHTML=items.map((l,i)=>{const st=lessonStatus(l.id);return `<button class="mini-row-v126" data-featured-lesson="${l.id}"><span class="mini-ico ${['blue','purple','green','orange'][i%4]}">${['▣','↗','◇','▦'][i%4]}</span><span><b>Bài ${l.id}. ${esc(l.title)}</b><small>${esc(topicBy(l.topic).name)} · ${st.label}${st.pct===null?'':` ${st.pct}%`}</small></span><i>›</i></button>`}).join('');
      featured.querySelectorAll('[data-featured-lesson]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.featuredLesson));
    }
    if(wrong){
      const rows=state.wrongIds.slice(0,4).map(id=>course.questions.find(q=>q.id===id)).filter(Boolean);
      wrong.innerHTML=rows.length?rows.map(q=>{const r=state.wrongRecovery?.[q.id]||{recoveryStreak:0};return `<button class="mini-row-v126 wrong-row-v126" data-wrong-lesson="${q.lessonId}"><span class="mini-ico red">×</span><span><b>${esc(q.question.length>54?q.question.slice(0,54)+'…':q.question)}</b><small>Bài ${q.lessonId} · Tiến trình ${r.recoveryStreak||0}/${RECOVERY_TARGET}</small></span><i>›</i></button>`}).join(''):`<div class="empty-good-v126"><span>✓</span><div><b>Chưa có câu sai cần ôn</b><small>Khi em làm sai, hệ thống sẽ lưu vào đây để luyện bù.</small></div></div>`;
      wrong.querySelectorAll('[data-wrong-lesson]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.wrongLesson));
    }
    if(levels){
      const palette={"Nhận biết":['green','#16a34a'],"Thông hiểu":['blue','#2563eb'],"Vận dụng":['orange','#f59e0b'],"Vận dụng cao":['red','#ef4444']};
      levels.innerHTML=levelPerformance().map(x=>{const p=x.pct??0,[cls,color]=palette[x.level]||['blue','#2563eb'];return `<div class="level-bar-row"><span class="level-dot ${cls}"></span><b>${esc(x.level)}</b><div class="level-track"><i style="width:${p}%;background:${color}"></i></div><strong>${x.pct===null?'--':p+'%'}</strong></div>`}).join('');
    }
  }
  function show(name){
    $$('.view').forEach(v=>v.classList.remove('active'));const v=$(`#view-${name}`);if(v)v.classList.add('active');
    window.scrollTo({top:0,behavior:'smooth'});$('#navLinks').classList.remove('open');$('#moreMenu')?.classList.remove('open');
  }

  function renderTopics(){
    const root=$('#topicGrid');
    root.innerHTML=course.topics.map(t=>{const qs=questionsForTopic(t.id).length,ls=t.lessons.map(lessonBy).filter(Boolean),master=ls.filter(l=>lessonStatus(l.id).key==='master').length;
      return `<article class="topic-card"><div class="topic-icon">${t.icon}</div><div><span class="eyebrow">CHỦ ĐỀ ${t.id}</span><h3>${esc(t.name)}</h3><p>${ls.length} bài · ${qs} câu hỏi · ${master}/${ls.length} bài thành thạo</p><div class="mini-progress"><span style="width:${ls.length?Math.round(master/ls.length*100):0}%"></span></div><button class="btn primary" data-topic="${t.id}">Mở chủ đề</button> <button class="btn ghost" data-topicquiz="${t.id}">Luyện 20 câu</button></div></article>`}).join('');
    root.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>openTopic(+b.dataset.topic));
    root.querySelectorAll('[data-topicquiz]').forEach(b=>b.onclick=()=>startQuiz(pickQuestions(questionsForTopic(+b.dataset.topicquiz),20),{mode:'topic',title:`Luyện Chủ đề ${b.dataset.topicquiz}`,timer:0}));
  }
  function renderLessonsAll(){const root=$('#lessonGridAll');root.innerHTML=course.lessons.map(l=>lessonCard(l)).join('');bindLessonCards(root);}
  function lessonCard(l){
    const qn=questionsForLesson(l.id).length,s=lessonStatus(l.id),score=s.pct===null?'':` · Tốt nhất ${s.pct}%`;
    return `<button class="lesson-card status-${s.key}" data-lesson="${l.id}"><div class="lesson-card-top"><span>BÀI ${l.id}</span><em class="status-pill ${s.key}">${s.icon} ${s.label}</em></div><strong>${esc(l.title)}</strong><small>${qn} câu hỏi${score}</small></button>`;
  }
  function bindLessonCards(root){root.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.lesson));}
  function openTopic(id){
    const t=topicBy(id),ls=t.lessons.map(lessonBy).filter(Boolean);
    $('#topicDetail').innerHTML=`<button class="text-btn" id="backTopics">← Chủ đề</button><div class="lesson-hero"><span class="eyebrow">CHỦ ĐỀ ${t.id}</span><h2>${esc(t.name)}</h2><p>${ls.length} bài · ${questionsForTopic(id).length} câu hỏi</p><button class="btn primary" id="topicQuizBtn">Luyện 20 câu chủ đề</button></div><div class="lesson-grid">${ls.map(lessonCard).join('')}</div>`;
    $('#backTopics').onclick=()=>show('topics');$('#topicQuizBtn').onclick=()=>startQuiz(pickQuestions(questionsForTopic(id),20),{mode:'topic',title:`Chủ đề ${id} – ${t.name}`,timer:0});bindLessonCards($('#topicDetail'));show('topic');
  }
  function levelCounts(qs){return course.levels.map(l=>[l,qs.filter(q=>q.level===l).length]);}
  function openLesson(id){
    const l=lessonBy(id),qs=questionsForLesson(id),status=lessonStatus(id),cards=l.summary.map((s,i)=>`<div class="remember"><b>${i+1}. Kiến thức trọng tâm</b><span>${esc(s)}</span></div>`).join('');
    $('#lessonDetail').innerHTML=`<button class="text-btn" id="backLessons">← Danh sách bài</button><div class="lesson-hero lesson-hero-v12"><div><span class="eyebrow">BÀI ${l.id} · CHỦ ĐỀ ${l.topic}</span><h2>${esc(l.title)}</h2><p>${esc(topicBy(l.topic).name)}</p></div><div class="lesson-status-box ${status.key}"><small>TRẠNG THÁI</small><b>${status.icon} ${status.label}</b><span>${status.pct===null?'Hãy làm bài luyện để xác định mức độ.':`Điểm tốt nhất: ${status.pct}%`}</span></div><div class="question-counts">${levelCounts(qs).map(x=>`<span>${x[0]}: ${x[1]}</span>`).join('')}</div><div class="lesson-quiz-actions"><button class="btn primary" id="lessonQuiz">Luyện 10 câu</button><button class="btn ghost" id="lessonAll">Luyện toàn bộ ${qs.length} câu</button>${status.key!=='master'?'<span class="mastery-hint">Mục tiêu thành thạo: ≥80%</span>':'<span class="mastery-hint success">✓ Đã đạt ngưỡng thành thạo</span>'}</div></div><div class="content-grid"><div class="panel"><h3>Kiến thức cần nhớ</h3><div style="display:grid;gap:10px">${cards}</div></div><div class="panel"><h3>Flashcard nhanh</h3><div class="flashcard" id="singleFlash"><div class="flash-inner"><div class="flash-front"><small>BÀI ${l.id}</small><strong>${esc(l.title)}</strong><span>Nhấp để lật</span></div><div class="flash-back"><small>GỢI NHỚ</small><strong>${esc(l.summary[0])}</strong></div></div></div></div></div>`;
    $('#backLessons').onclick=()=>show('lessons');
    $('#lessonQuiz').onclick=()=>startQuiz(pickQuestions(qs,10),{mode:'lesson',title:`Bài ${l.id} – ${l.title}`,lessonId:id,timer:0});
    $('#lessonAll').onclick=()=>startQuiz(shuffle(qs),{mode:'lesson-all',title:`Bài ${l.id} – Toàn bộ câu hỏi`,lessonId:id,timer:0});
    $('#singleFlash').onclick=e=>e.currentTarget.classList.toggle('flipped');show('lesson');
  }

  function renderFlashcards(){
    const cards=course.lessons.flatMap(l=>l.summary.map((s,i)=>({l,s,i})));let idx=0;const root=$('#flashContent');
    function paint(){const x=cards[idx];root.innerHTML=`<div class="section-head"><div><span class="eyebrow">FLASHCARD · ${idx+1}/${cards.length}</span><h2>Bài ${x.l.id}. ${esc(x.l.title)}</h2></div></div><div class="panel"><div class="flashcard" id="globalFlash"><div class="flash-inner"><div class="flash-front"><small>NHẤP ĐỂ LẬT</small><strong>${esc(x.l.title)}</strong></div><div class="flash-back"><small>GỢI NHỚ ${x.i+1}</small><strong>${esc(x.s)}</strong></div></div></div><div class="flash-controls"><button class="btn ghost" id="flashPrev">← Trước</button><button class="btn primary" id="flashNext">Sau →</button></div></div>`;$('#globalFlash').onclick=e=>e.currentTarget.classList.toggle('flipped');$('#flashPrev').onclick=()=>{idx=(idx-1+cards.length)%cards.length;paint()};$('#flashNext').onclick=()=>{idx=(idx+1)%cards.length;paint()};}
    paint();
  }

  function renderPractice(){
    const root=$('#practiceContent'),hasPre=state.diagnosticHistory.some(x=>x.phase==='pre');
    root.innerHTML=`<div class="section-head"><div><span class="eyebrow">LUYỆN TẬP CÁ NHÂN HOÁ</span><h2>Chọn cách luyện Tin học ${grade}</h2><p>Ưu tiên luyện đúng phần còn yếu thay vì làm lại toàn bộ một cách ngẫu nhiên.</p></div></div><div class="practice-grid v12-practice"><article class="practice-card featured"><div class="review-icon">✨</div><h3>Luyện theo gợi ý</h3><p>Website ưu tiên câu sai, mức độ còn yếu và bài chưa thành thạo.</p><button class="btn primary" id="adaptive10">Luyện 10 câu phù hợp</button></article><article class="practice-card"><div class="review-icon">🎯</div><h3>${hasPre?'Đánh giá lại':'Đánh giá đầu vào'}</h3><p>15 câu · 15 phút · phân bố theo ${course.levels.map(x=>esc(x)).join(' – ')} để theo dõi tiến bộ.</p><button class="btn primary" id="practiceDiagnostic">Bắt đầu</button></article><article class="practice-card"><div class="review-icon">🧩</div><h3>Câu cần củng cố</h3><p>Câu sai chỉ rời sổ sau khi trả lời đúng lại ${RECOVERY_TARGET} lần.</p><button class="btn primary" id="practiceWrong">Mở sổ câu cần ôn</button></article><article class="practice-card"><div class="review-icon">🎲</div><h3>Luyện ngẫu nhiên</h3><p>20 câu từ toàn bộ chương trình.</p><button class="btn ghost" id="random20">Bắt đầu</button></article><article class="practice-card"><div class="review-icon">⏱</div><h3>Thi thử</h3><p>30 câu · 45 phút · xem đáp án sau khi nộp.</p><button class="btn ghost" id="practiceExam">Thi thử ngay</button></article></div><div class="panel"><h3>Luyện theo mức độ</h3><div class="level-actions">${course.levels.map(l=>`<button class="btn ghost" data-p-level="${esc(l)}">${esc(l)}</button>`).join('')}</div></div><div class="panel"><h3>Luyện theo chủ đề</h3><div class="level-actions">${course.topics.map(t=>`<button class="btn ghost" data-p-topic="${t.id}">Chủ đề ${t.id}</button>`).join('')}</div></div>`;
    $('#adaptive10').onclick=startAdaptive;$('#practiceDiagnostic').onclick=startDiagnostic;$('#random20').onclick=()=>startQuiz(pickQuestions(course.questions,20),{mode:'practice',title:`Luyện ngẫu nhiên Tin ${grade}`,timer:0});$('#practiceWrong').onclick=renderWrong;$('#practiceExam').onclick=startExam;
    root.querySelectorAll('[data-p-topic]').forEach(b=>b.onclick=()=>startQuiz(pickQuestions(questionsForTopic(+b.dataset.pTopic),20),{mode:'topic',title:`Luyện Chủ đề ${b.dataset.pTopic}`,timer:0}));
    root.querySelectorAll('[data-p-level]').forEach(b=>{b.onclick=()=>{const level=b.dataset.pLevel,pool=course.questions.filter(q=>q.level===level);startQuiz(pickQuestions(pool,15),{mode:'level',title:`Luyện mức ${level}`,timer:0,targetLevel:level});};});
  }
  function pickQuestions(pool,n){return shuffle(pool).slice(0,Math.min(n,pool.length));}
  function balancedQuestions(n=15){
    const out=[],base=Math.floor(n/course.levels.length),extra=n%course.levels.length;
    course.levels.forEach((level,i)=>out.push(...pickQuestions(course.questions.filter(q=>q.level===level),base+(i<extra?1:0))));
    if(out.length<n){const used=new Set(out.map(q=>q.id));out.push(...pickQuestions(course.questions.filter(q=>!used.has(q.id)),n-out.length));}
    return shuffle(out).slice(0,n);
  }
  function adaptiveQuestions(n=10){
    const picked=[],used=new Set(),push=q=>{if(q&&!used.has(q.id)&&picked.length<n){used.add(q.id);picked.push(q);}};
    shuffle(course.questions.filter(q=>state.wrongIds.includes(q.id))).forEach(push);
    const weak=weakLevel();if(weak)shuffle(course.questions.filter(q=>q.level===weak.level)).forEach(push);
    const rec=recommendedLesson();if(rec)shuffle(questionsForLesson(rec.id)).forEach(push);
    shuffle(course.questions).forEach(push);return picked.slice(0,n);
  }
  function startAdaptive(){startQuiz(adaptiveQuestions(10),{mode:'adaptive',title:'Luyện theo gợi ý cá nhân',timer:0});}
  function startDiagnostic(){
    if(!validStudentProfile(profile,grade)){showStudentGate(true);return;}
    if(rosterProtected()&&(!syncReady||pending142().length)){alert('Cần tải hồ sơ trực tuyến trước khi xác định giai đoạn đánh giá.');sync142();return;}
    const hasPre=state.diagnosticHistory.some(x=>x.phase==='pre'),phase=hasPre?'post':'pre';
    startQuiz(balancedQuestions(15),{mode:`diagnostic-${phase}`,diagnosticPhase:phase,title:hasPre?'Đánh giá lại năng lực':'Đánh giá đầu vào',timer:15*60});
  }
  function startExam(){startQuiz(pickQuestions(course.questions,course.examQuestions),{mode:'exam',title:`Thi thử Tin học ${grade} – 30 câu`,timer:course.examMinutes*60});}

  function officialTestId(opts){
    if(opts?.diagnosticPhase)return `g${grade}-diagnostic-${opts.diagnosticPhase}`;
    if(opts?.mode==='exam')return `g${grade}-exam`;
    return '';
  }
  function draftKey(attemptId){return attemptId?`tin_official_draft_${attemptId}`:'';}
  function loadTimedDraft(attemptId){
    if(!attemptId)return null;try{return JSON.parse(localStorage.getItem(draftKey(attemptId))||'null')}catch(e){return null;}
  }
  function saveTimedDraft(){
    if(!quiz?.opts?.officialAttemptId)return;
    try{localStorage.setItem(draftKey(quiz.opts.officialAttemptId),JSON.stringify({answers:quiz.answers,index:quiz.index,qids:quiz.qs.map(q=>q.id)}));}catch(e){}
  }
  function clearTimedDraft(){if(quiz?.opts?.officialAttemptId)try{localStorage.removeItem(draftKey(quiz.opts.officialAttemptId));}catch(e){}}
  async function beginOfficialQuiz(qs,opts){
    const testId=officialTestId(opts);if(!testId){startQuizLocal(qs,opts);return;}
    if(!configured()){alert('Chưa kết nối Apps Script nên không thể bắt đầu bài kiểm tra chính thức.');return;}
    if(!validStudentProfile(profile,grade)){showStudentGate(true);return;}
    beginBusy=true;
    try{
      const data=await apiGet('beginTest',{authToken:profile.authToken,grade:String(grade),className:profile.className,studentId:profile.studentId,testId,questionIds:JSON.stringify(qs.map(q=>q.id))},12000);
      if(!data?.ok){alert(data?.message||'Bài kiểm tra hiện chưa được phép thực hiện.');return;}
      const byId=new Map(course.questions.map(q=>[String(q.id),q]));
      const serverQs=(Array.isArray(data.questionIds)?data.questionIds:[]).map(id=>byId.get(String(id))).filter(Boolean);
      const finalQs=serverQs.length?serverQs:qs;
      startQuizLocal(finalQs,{...opts,officialTestId:testId,officialAttemptId:String(data.attemptId||''),serverRemaining:Number(data.remainingSeconds)||opts.timer,elapsedSeconds:Number(data.elapsedSeconds)||0,resumed:!!data.resume});
    }catch(err){alert('Không kết nối được máy chủ để xác nhận lượt làm. Vui lòng kiểm tra Internet và thử lại.');}finally{beginBusy=false;}
  }
  function startQuiz(qs,opts){
    if(syncBusy||beginBusy){alert('Đang đồng bộ hồ sơ hoặc xác nhận lượt làm. Em thử lại sau.');return;}
    if(quiz&&!quiz.submitted){alert('Em đang có một lượt làm chưa nộp.');show('quiz');return;}
    if(!validStudentProfile(profile,grade)){showStudentGate(true);return;}if(!qs.length)return;
    if(opts.timer&&rosterProtected()){if(!syncReady||pending142().length){alert('Cần đồng bộ hồ sơ thành công trước khi bắt đầu kiểm tra. Bấm Đồng bộ ngay rồi thử lại.');sync142();return;}return beginOfficialQuiz(qs,opts);}
    startQuizLocal(qs,opts);
  }
  function startQuizLocal(qs,opts){
    clearInterval(timerHandle);
    const remaining=Number(opts.serverRemaining??opts.timer??0);
    const elapsed=Math.max(0,Number(opts.elapsedSeconds||0));
    quiz={qs:[...qs],opts,index:0,answers:{},start:Date.now()-elapsed*1000,remaining,submitted:false,timerInitialRemaining:remaining,timerPerfStart:performance.now()};
    const draft=loadTimedDraft(opts.officialAttemptId);
    if(draft&&draft.answers&&Array.isArray(draft.qids)&&draft.qids.join('|')===quiz.qs.map(q=>q.id).join('|')){quiz.answers=draft.answers||{};quiz.index=clamp(Number(draft.index)||0,0,quiz.qs.length-1);}
    $('#quizTitle').textContent=opts.title;$('#quizStudent').textContent=`${profile.name} · ${profile.className} · Khối ${grade}${opts.resumed?' · Tiếp tục lượt đang làm':''}`;renderQuestion();
    updateTimerBadge();
    if(remaining){timerHandle=setInterval(()=>{quiz.remaining=Math.max(0,Math.ceil(quiz.timerInitialRemaining-(performance.now()-quiz.timerPerfStart)/1000));updateTimerBadge();if(quiz.remaining<=0){clearInterval(timerHandle);finishQuiz('timeout');}},1000);}
    show('quiz');
  }
  function fmtTime(s){return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
  function updateTimerBadge(){
    const el=$('#quizTimer');if(!quiz?.opts?.timer){el.hidden=true;el.classList.remove('timer-warning','timer-urgent');return;}
    el.hidden=false;el.textContent=`⏳ ${fmtTime(quiz.remaining)}`;el.classList.toggle('timer-warning',quiz.remaining<=300&&quiz.remaining>60);el.classList.toggle('timer-urgent',quiz.remaining<=60);
  }
  function answeredCount(){return quiz.qs.reduce((n,q)=>n+(quiz.answers[q.id]!==undefined?1:0),0);}
  function unansweredIndexes(){return quiz.qs.map((q,i)=>quiz.answers[q.id]===undefined?i:-1).filter(i=>i>=0);}
  function questionNavigator(){
    return `<div class="question-navigator"><div class="question-nav-head"><span><b>Điều hướng câu hỏi</b></span><small>✓ Đã chọn · Bấm số để xem lại</small></div><div class="question-nav-grid">${quiz.qs.map((q,i)=>`<button type="button" class="question-nav-btn ${quiz.answers[q.id]!==undefined?'answered':''} ${i===quiz.index?'current':''}" data-qnav="${i}" aria-label="Đi đến câu ${i+1}">${i+1}</button>`).join('')}</div></div>`;
  }
  function renderQuestion(){
    const q=quiz.qs[quiz.index],sel=quiz.answers[q.id],answered=answeredCount(),remaining=quiz.qs.length-answered;
    $('#quizCounter').textContent=`Câu ${quiz.index+1}/${quiz.qs.length} · Đã làm ${answered} · Còn ${remaining}`;$('#quizProgress').style.width=(answered/quiz.qs.length*100)+'%';
    $('#quizBody').innerHTML=`<div class="quiz-meta"><span>${esc(q.level)}</span><span>Bài ${q.lessonId}</span><span>Chủ đề ${q.topicId}</span></div><h2>${esc(q.question)}</h2><p class="answer-hint">Chọn một phương án. Em có thể đổi đáp án bất cứ lúc nào trước khi nộp bài.</p><div class="options">${q.options.map((o,i)=>`<button class="option ${sel===i?'selected':''}" data-option="${i}"><b>${letters[i]}</b><span>${esc(o)}</span></button>`).join('')}</div>${questionNavigator()}<div class="quiz-actions"><button class="btn ghost" id="prevQ" ${quiz.index===0?'disabled':''}>← Trước</button><div class="quiz-action-right">${quiz.index<quiz.qs.length-1?'<button class="btn primary" id="nextQ">Tiếp →</button>':''}<button class="btn submit-quiz" id="finishQ">Nộp bài</button></div></div>`;
    $('#quizBody').querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{quiz.answers[q.id]=+b.dataset.option;saveTimedDraft();renderQuestion();});
    $('#quizBody').querySelectorAll('[data-qnav]').forEach(b=>b.onclick=()=>{quiz.index=+b.dataset.qnav;saveTimedDraft();renderQuestion();window.scrollTo({top:0,behavior:'smooth'});});
    $('#prevQ').onclick=()=>{quiz.index--;saveTimedDraft();renderQuestion()};if($('#nextQ'))$('#nextQ').onclick=()=>{quiz.index++;saveTimedDraft();renderQuestion()};$('#finishQ').onclick=requestFinish;
  }
  function requestFinish(){
    const missing=unansweredIndexes();if(!missing.length){finishQuiz('manual');return;}
    openSubmitGate(missing);
  }
  function openSubmitGate(missing){
    const gate=$('#submitGate');$('#submitGateCount').textContent=`Bạn còn ${missing.length}/${quiz.qs.length} câu chưa trả lời.`;
    $('#submitGateList').textContent=`Câu chưa trả lời: ${missing.map(i=>i+1).join(', ')}.`;
    gate.classList.add('show');gate.setAttribute('aria-hidden','false');document.body.classList.add('gate-open');
    $('#submitContinue').onclick=()=>{closeSubmitGate();quiz.index=missing[0];renderQuestion();setTimeout(()=>window.scrollTo({top:0,behavior:'smooth'}),30);};
    $('#submitAnyway').onclick=()=>{closeSubmitGate();finishQuiz('manual');};
  }
  function closeSubmitGate(){const gate=$('#submitGate');gate.classList.remove('show');gate.setAttribute('aria-hidden','true');document.body.classList.remove('gate-open');}

  function updateWrongRecovery(q,answeredCorrectly,wasAnswered){
    if(!wasAnswered)return;
    const r=state.wrongRecovery[q.id]||{wrongCount:0,recoveryStreak:0};
    if(answeredCorrectly){
      if(state.wrongIds.includes(q.id)){
        r.recoveryStreak=(r.recoveryStreak||0)+1;
        if(r.recoveryStreak>=RECOVERY_TARGET)state.wrongIds=state.wrongIds.filter(id=>id!==q.id);
      }
    }else{
      r.wrongCount=(r.wrongCount||0)+1;r.recoveryStreak=0;
      if(!state.wrongIds.includes(q.id))state.wrongIds.push(q.id);
    }
    state.wrongRecovery[q.id]=r;
  }
  function updateLevelStats(byLevel){
    state.levelStats=state.levelStats||{};
    Object.entries(byLevel).forEach(([level,x])=>{const cur=state.levelStats[level]||{right:0,total:0};cur.right+=x.right;cur.total+=x.total;state.levelStats[level]=cur;});
  }
  function updateLessonMastery(lessonId,pct,correct,total,byLevel){
    if(!lessonId)return;state.lessonStats=state.lessonStats||{};const prev=state.lessonStats[lessonId]||{attempts:0,bestPct:0,lastPct:0};
    const next={...prev,attempts:(prev.attempts||0)+1,lastPct:pct,bestPct:Math.max(prev.bestPct||0,pct),lastCorrect:correct,lastTotal:total,lastDate:new Date().toISOString(),lastByLevel:byLevel};
    state.lessonStats[lessonId]=next;
    if(next.bestPct>=MASTERY){if(!state.completedLessons.includes(Number(lessonId)))state.completedLessons.push(Number(lessonId));}
  }
  function diagnosticRecord(phase,pct,point,correct,total,byLevel){
    const levels={};Object.entries(byLevel).forEach(([k,v])=>levels[k]={right:v.right,total:v.total,pct:v.total?Math.round(v.right/v.total*100):0});
    state.diagnosticHistory.unshift({phase,date:new Date().toISOString(),pct,point:Number(point),correct,total,levels});
    state.diagnosticHistory=state.diagnosticHistory.slice(0,10);
  }
  function scoreClass(pct){return pct>=MASTERY?'master':pct>=DEVELOPING?'learning':'weak';}
  function resultRecommendation(byLevel,byLesson){
    const levels=Object.entries(byLevel).map(([level,x])=>({level,...x,pct:x.total?Math.round(x.right/x.total*100):0})).sort((a,b)=>a.pct-b.pct);
    const weakest=levels[0]||null;
    const lessonRows=Object.entries(byLesson).map(([id,x])=>({id:Number(id),...x,pct:x.total?Math.round(x.right/x.total*100):0})).sort((a,b)=>a.pct-b.pct);
    const weakLesson=lessonRows[0]?lessonBy(lessonRows[0].id):recommendedLesson();
    return {weakest,weakLesson};
  }

  function finishQuiz(reason='manual'){
    if(quiz.submitted)return;quiz.submitted=true;clearInterval(timerHandle);closeSubmitGate();if(!rosterProtected())clearTimedDraft();
    let correct=0,answered=0,byLevel={},byTopic={},byLesson={};
    quiz.qs.forEach(q=>{
      const a=quiz.answers[q.id],wasAnswered=a!==undefined,ok=a===q.correctAnswer;if(wasAnswered)answered++;if(ok)correct++;
      if(!byLevel[q.level])byLevel[q.level]={right:0,total:0};byLevel[q.level].total++;if(ok)byLevel[q.level].right++;
      if(!byTopic[q.topicId])byTopic[q.topicId]={right:0,total:0};byTopic[q.topicId].total++;if(ok)byTopic[q.topicId].right++;
      if(!byLesson[q.lessonId])byLesson[q.lessonId]={right:0,total:0};byLesson[q.lessonId].total++;if(ok)byLesson[q.lessonId].right++;
      if(wasAnswered){state.attempted++;if(ok)state.correct++;updateWrongRecovery(q,ok,wasAnswered);}
    });
    const total=quiz.qs.length,pct=Math.round(correct/total*100),point=(correct/total*10).toFixed(1);
    updateLevelStats(byLevel);
    if(quiz.opts.lessonId)updateLessonMastery(quiz.opts.lessonId,pct,correct,total,byLevel);
    if(quiz.opts.diagnosticPhase)diagnosticRecord(quiz.opts.diagnosticPhase,pct,point,correct,total,byLevel);
    const hist={date:new Date().toISOString(),title:quiz.opts.title,point:Number(point),score:correct,total};if(quiz.opts.mode==='exam'){state.examHistory.unshift(hist);state.examHistory=state.examHistory.slice(0,20);}
    save();renderLessonsAll();renderTopics();renderPractice();

    const rec=resultRecommendation(byLevel,byLesson);
    const resultLevels=COGNITIVE_LEVELS.map(level=>{const x=byLevel[level]||{right:0,total:0};return {level,right:x.right||0,total:x.total||0,pct:x.total?Math.round(x.right/x.total*100):null};});
    const weakestRows=extremeLevels(resultLevels,'min',1),strongestRows=extremeLevels(resultLevels,'max',1),weakest=weakestRows[0]||rec.weakest;
    const lessonResult=quiz.opts.lessonId?lessonStatus(quiz.opts.lessonId):null;
    const analysisCards=resultLevels.map(x=>{const l=x.level;if(!x.total){const bankHasLevel=course.questions.some(q=>q.level===l);return `<div class="level-analysis neutral"><div><b>${esc(l)}</b><span>0/0</span></div><div class="level-track"><span class="neutral" style="width:0%"></span></div><small>${bankHasLevel?'Lượt làm này chưa có câu ở mức này.':'Ngân hàng khối này hiện chưa có câu ở mức này.'}</small></div>`;}const lp=x.pct;return `<div class="level-analysis ${scoreClass(lp)}"><div><b>${esc(l)}</b><span>${x.right}/${x.total}</span></div><div class="level-track"><span class="${scoreClass(lp)}" style="width:${lp}%"></span></div><small>${lp}% · ${lp>=MASTERY?'Thành thạo':lp>=DEVELOPING?'Đang củng cố':'Cần ôn lại'}</small></div>`}).join('');
    const diagnosticNote=quiz.opts.diagnosticPhase?`<div class="evidence-note"><b>${quiz.opts.diagnosticPhase==='pre'?'📍 Đã ghi nhận đánh giá đầu vào':'📈 Đã ghi nhận đánh giá sau ôn tập'}</b><span>Kết quả này được lưu để so sánh tiến bộ trong mục Tiến độ.</span></div>`:'';
    const timeoutNote=reason==='timeout'?`<div class="evidence-note timeout-note"><b>⏰ Hết thời gian</b><span>Hệ thống đã tự động nộp bài khi đồng hồ về 00:00.</span></div>`:'';
    const review=quiz.qs.map((q,i)=>{const a=quiz.answers[q.id],ok=a===q.correctAnswer;return `<article class="review-item ${ok?'ok':'bad'}"><b>Câu ${i+1}: ${esc(q.question)}</b><p>Em chọn: ${a===undefined?'Chưa trả lời':letters[a]+'. '+esc(q.options[a])}</p><p>Đáp án: <strong>${letters[q.correctAnswer]}. ${esc(q.options[q.correctAnswer])}</strong></p><small>${esc(q.explanation)}</small></article>`}).join('');
    $('#resultContent').innerHTML=`
      <div class="result-hero v12-result"><div class="score-ring" style="--p:${pct}"><div><strong>${point}</strong><span>/10</span></div></div><div class="result-summary"><span class="eyebrow">KẾT QUẢ · TIN HỌC ${grade}</span><h2>${correct}/${total} câu đúng · ${pct}%</h2><p>${esc(profile.name)} · ${esc(profile.className)} · đã trả lời ${answered}/${total} câu.</p>${lessonResult?`<div class="result-status ${lessonResult.key}"><b>${lessonResult.icon} ${lessonResult.label}</b><span>${lessonResult.pct}% · Mục tiêu thành thạo ≥${MASTERY}%</span></div>`:''}${diagnosticNote}${timeoutNote}<div id="resultSyncStatus" class="sync-status">Chuẩn bị gửi kết quả...</div><div class="result-actions"><button class="btn primary" id="adaptiveAfter">✨ Luyện phần cần củng cố</button>${quiz.opts.officialTestId?'':'<button class="btn ghost" id="retryBtn">Làm lại</button>'}<button class="btn ghost" id="homeAfter">Trang chủ</button></div></div></div>
      <div class="analysis-grid-v12"><div class="panel"><span class="eyebrow">PHÂN TÍCH THEO MỨC ĐỘ</span><h3>Điểm mạnh – điểm cần cải thiện</h3><div class="level-analysis-list">${analysisCards}</div></div><div class="panel recommendation-panel"><span class="eyebrow">GỢI Ý CÁ NHÂN</span><h3>${weakestRows.length?`Ưu tiên: ${esc(joinLevelNames(weakestRows))}`:weakest?`Ưu tiên: ${esc(weakest.level)}`:'Tiếp tục luyện tập'}</h3><p>${weakestRows.length?`${weakestRows.length>1?'Các mức':'Mức'} ${esc(joinLevelNames(weakestRows))} đạt ${weakestRows[0].pct}%. ${weakestRows[0].pct<DEVELOPING?'Nên luyện lại ngay để củng cố nền tảng.':'Chỉ cần luyện thêm để đạt ngưỡng thành thạo.'}`:weakest?`Mức ${esc(weakest.level)} đạt ${weakest.pct}%. ${weakest.pct<DEVELOPING?'Nên luyện lại ngay để củng cố nền tảng.':'Chỉ cần luyện thêm để đạt ngưỡng thành thạo.'}`:'Hãy tiếp tục tích luỹ dữ liệu học tập.'}</p>${rec.weakLesson?`<div class="recommend-lesson"><small>BÀI NÊN ÔN TIẾP</small><b>Bài ${rec.weakLesson.id}. ${esc(rec.weakLesson.title)}</b><button class="text-btn" data-result-lesson="${rec.weakLesson.id}">Mở bài →</button></div>`:''}${strongestRows.length?`<p class="positive-note">✓ Điểm mạnh hiện tại: <b>${esc(joinLevelNames(strongestRows))} (${strongestRows[0].pct}%)</b></p>`:''}</div></div>
      <div class="panel"><h3>Đáp án và giải thích</h3>${review}</div>`;
    if($('#retryBtn'))$('#retryBtn').onclick=()=>startQuiz(pickQuestions(quiz.qs,quiz.qs.length),quiz.opts);$('#homeAfter').onclick=()=>show('home');$('#adaptiveAfter').onclick=startAdaptive;
    $('#resultContent').querySelectorAll('[data-result-lesson]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.resultLesson));show('results');
    const payload=resultPayload(correct,total,point,pct,answered,byTopic,byLevel,weakest,lessonResult);
    if(rosterProtected()){
      const outcomes=quiz.qs.filter(q=>quiz.answers[q.id]!==undefined).map(q=>[String(q.id),quiz.answers[q.id]===q.correctAnswer]);
      enqueue142(payload,outcomes);
    }else sendResult(payload);
  }

  function appConfig(){return window.APP_CONFIG||{}}
  function endpoint(){return String(appConfig().RESULTS_ENDPOINT||'').trim()}
  function configured(){return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(endpoint())}
  function apiGet(mode,params={},timeout=10000){
    return new Promise((resolve,reject)=>{
      if(!configured()){reject(new Error('not-configured'));return;}
      const cb='__studentApi_'+Date.now()+'_'+Math.random().toString(36).slice(2);let done=false,script=document.createElement('script');
      const finish=(ok,value)=>{if(done)return;done=true;clearTimeout(t);try{delete window[cb]}catch(e){window[cb]=undefined}script.remove();ok?resolve(value):reject(value)};
      window[cb]=data=>finish(true,data);
      const q=new URLSearchParams({mode,callback:cb,...Object.fromEntries(Object.entries(params).map(([k,v])=>[k,String(v??'')]))});
      script.src=endpoint()+(endpoint().includes('?')?'&':'?')+q.toString();script.async=true;script.onerror=()=>finish(false,new Error('network'));
      const t=setTimeout(()=>finish(false,new Error('timeout')),timeout);document.body.appendChild(script);
    });
  }
  function deviceId(){let x=localStorage.getItem('tin_review_device_id');if(x&&!/^[A-Za-z0-9_-]{1,120}$/.test(x)){x=x.replace(/[^A-Za-z0-9_-]/g,'_').slice(0,120);localStorage.setItem('tin_review_device_id',x)}if(!x){x=(crypto.randomUUID?crypto.randomUUID():`dev-${Date.now()}-${Math.random().toString(36).slice(2)}`);localStorage.setItem('tin_review_device_id',x)}return x}
  function resultPayload(correct,total,point,pct,answered,byTopic,byLevel,weakest,lessonResult){
    const lv=n=>byLevel[n]||{right:0,total:0};return {studentName:profile.name,className:profile.className,studentCode:profile.studentCode,grade:String(grade),sessionType:quiz.opts.mode,quizTitle:quiz.opts.title,score10:point,correct,total,percent:pct,answered,durationSeconds:Math.max(0,Math.round((Date.now()-quiz.start)/1000)),nbCorrect:lv('Nhận biết').right,nbTotal:lv('Nhận biết').total,thCorrect:lv('Thông hiểu').right,thTotal:lv('Thông hiểu').total,vdCorrect:lv('Vận dụng').right,vdTotal:lv('Vận dụng').total,vdcCorrect:lv('Vận dụng cao').right,vdcTotal:lv('Vận dụng cao').total,topicSummary:JSON.stringify(byTopic),learningStatus:lessonResult?.label||'',weakestLevel:weakest?.level||'',diagnosticPhase:quiz.opts.diagnosticPhase||'',attemptId:quiz.opts.officialAttemptId||(crypto.randomUUID?crypto.randomUUID():`att-${Date.now()}-${Math.random().toString(36).slice(2)}`),officialTestId:quiz.opts.officialTestId||'',officialAttemptId:quiz.opts.officialAttemptId||'',authToken:profile.authToken||'',deviceId:deviceId(),submittedAt:new Date().toISOString(),pageUrl:location.href,userAgent:navigator.userAgent};
  }
  function sendResult(payload){
    const status=$('#resultSyncStatus');if(!configured()){if(status)status.innerHTML='⚠️ <strong>Chưa kết nối Google Sheet.</strong> Kết quả vẫn lưu trên thiết bị.';return;}
    const form=document.createElement('form');form.method='POST';form.action=endpoint();form.target='resultSink';form.style.display='none';const input=document.createElement('input');input.type='hidden';input.name='payload';input.value=JSON.stringify(payload);form.appendChild(input);document.body.appendChild(form);form.submit();form.remove();if(status)status.innerHTML='📤 Đã gửi yêu cầu ghi kết quả về Google Sheets.';
  }

  function renderWrong(){
    const qs=course.questions.filter(q=>state.wrongIds.includes(q.id));
    $('#wrongContent').innerHTML=`<div class="section-head"><div><span class="eyebrow">SỔ CÂU CẦN CỦNG CỐ</span><h2>${qs.length} câu đang được theo dõi</h2><p>Để tránh “đúng một lần rồi quên”, mỗi câu chỉ rời sổ sau khi em trả lời đúng lại ${RECOVERY_TARGET} lần.</p></div>${qs.length?'<button class="btn primary" id="wrongQuiz">Luyện các câu cần ôn</button>':''}</div>${qs.length?`<div class="wrong-list">${qs.map(q=>{const r=state.wrongRecovery[q.id]||{wrongCount:1,recoveryStreak:0};return `<article><span>${esc(q.lesson)} · ${esc(q.level)}</span><b>${esc(q.question)}</b><div class="recovery"><span>Phục hồi: ${Math.min(r.recoveryStreak||0,RECOVERY_TARGET)}/${RECOVERY_TARGET}</span><div><i style="width:${Math.min(100,(r.recoveryStreak||0)/RECOVERY_TARGET*100)}%"></i></div></div><small>Đáp án đúng: ${letters[q.correctAnswer]}. ${esc(q.options[q.correctAnswer])}</small></article>`}).join('')}</div>`:'<div class="empty"><div>🎉</div><h3>Không còn câu cần củng cố</h3><p>Những câu sai sẽ xuất hiện lại ở đây nếu có.</p></div>'}`;
    if(oldResultCount142>0){$('#wrongContent').insertAdjacentHTML('afterbegin','<p class="legacy-note-142">Lưu ý: dữ liệu cũ trên Google Sheets không chứa mã từng câu. Sổ này gồm câu sai còn lưu được từ thiết bị cũ và các lượt có chi tiết từ v14.2.</p>');}
    if($('#wrongQuiz'))$('#wrongQuiz').onclick=()=>startQuiz(shuffle(qs),{mode:'wrong',title:'Ôn câu cần củng cố',timer:0});show('wrong');
  }

  function diagnosticComparison(){
    const pre=[...state.diagnosticHistory].reverse().find(x=>x.phase==='pre'),post=state.diagnosticHistory.find(x=>x.phase==='post');
    if(!pre)return `<div class="empty compact"><div>🎯</div><h3>Chưa có đánh giá đầu vào</h3><p>Thực hiện 15 câu để tạo đường cơ sở cho minh chứng tiến bộ.</p><button class="btn primary" id="progressDiagnostic">Đánh giá đầu vào</button></div>`;
    if(!post)return `<div class="diagnostic-compare"><div><small>ĐẦU VÀO</small><b>${pre.pct}%</b><span>${pre.correct}/${pre.total} câu</span></div><div class="compare-arrow">→</div><div><small>SAU ÔN TẬP</small><b>--</b><span>Chưa đánh giá lại</span></div></div><button class="btn primary" id="progressDiagnostic">Đánh giá lại</button>`;
    const delta=post.pct-pre.pct;return `<div class="diagnostic-compare"><div><small>ĐẦU VÀO</small><b>${pre.pct}%</b><span>${pre.correct}/${pre.total} câu</span></div><div class="compare-arrow">${delta>=0?'↗':'↘'} <strong>${delta>=0?'+':''}${delta}%</strong></div><div><small>SAU ÔN TẬP</small><b>${post.pct}%</b><span>${post.correct}/${post.total} câu</span></div></div><p class="notice">✓ Đã hoàn thành đủ một lượt đánh giá đầu vào và một lượt đánh giá sau ôn tập.</p>`;
  }
  function renderProgress(){
    const acc=overallAccuracy(),best=state.examHistory.length?Math.max(...state.examHistory.map(x=>x.point)):0,mastered=masteredLessons(),levels=levelPerformance();
    const levelHtml=levels.map(x=>{const bankHasLevel=course.questions.some(q=>q.level===x.level);return `<div class="progress-level"><div><b>${esc(x.level)}</b><span>${x.pct===null?'Chưa có dữ liệu':x.pct+'%'}</span></div><div class="level-track"><span class="${x.pct===null?'neutral':scoreClass(x.pct)}" style="width:${x.pct||0}%"></span></div><small>${x.total?`${x.right}/${x.total} câu đúng`:bankHasLevel?'Hãy làm luyện tập để ghi nhận dữ liệu.':'Ngân hàng khối này hiện chưa có câu ở mức này.'}</small></div>`}).join('');
    const badges=[
      {ok:state.attempted>=20,icon:'🚀',name:'Khởi động',desc:'Làm ít nhất 20 câu'},
      {ok:mastered>=5,icon:'🏅',name:'Bền bỉ',desc:'Thành thạo ít nhất 5 bài'},
      {ok:state.wrongIds.length===0&&state.attempted>=30,icon:'🧹',name:'Xử lí câu sai',desc:'Không còn câu cần củng cố'},
      {ok:best>=8,icon:'⭐',name:'Thi thử tốt',desc:'Đạt từ 8,0 điểm thi thử'}
    ];
    $('#progressContent').innerHTML=`<div class="section-head"><div><span class="eyebrow">HỒ SƠ NĂNG LỰC · TIN ${grade}</span><h2>${esc(profile.name||'Học sinh')}</h2><p>${esc(profile.className||'Chưa nhập lớp')} · Theo dõi mức thành thạo thay vì chỉ đếm lượt làm.</p></div></div><div class="metrics"><div class="metric"><b>${mastered}/${course.lessons.length}</b><span>Bài thành thạo</span></div><div class="metric"><b>${state.attempted}</b><span>Câu đã làm</span></div><div class="metric"><b>${acc}%</b><span>Độ chính xác</span></div><div class="metric"><b>${best.toFixed(1)}</b><span>Điểm thi thử cao nhất</span></div></div><div class="progress-layout"><div class="panel"><span class="eyebrow">BẢN ĐỒ NĂNG LỰC</span><h3>Theo mức độ nhận thức</h3>${levelHtml}</div><div class="panel"><span class="eyebrow">MINH CHỨNG TRƯỚC – SAU</span><h3>Đánh giá năng lực</h3>${diagnosticComparison()}</div></div><div class="panel"><span class="eyebrow">BẢN ĐỒ BÀI HỌC</span><h3>Trạng thái từng bài</h3><div class="lesson-grid compact-lessons">${course.lessons.map(lessonCard).join('')}</div></div><div class="panel"><span class="eyebrow">ĐỘNG LỰC HỌC TẬP</span><h3>Huy hiệu</h3><div class="badge-grid">${badges.map(b=>`<div class="learning-badge ${b.ok?'earned':''}"><span>${b.icon}</span><div><b>${b.name}</b><small>${b.desc}</small></div></div>`).join('')}</div></div><div class="danger-zone"><b>Đặt lại tiến độ Tin học ${grade}</b><p class="muted">Không xoá thông tin họ tên, chỉ xoá tiến độ/câu cần ôn/lịch sử của khối hiện tại.</p><button class="btn danger" id="resetProgress">Đặt lại tiến độ</button></div>`;
    bindLessonCards($('#progressContent'));if($('#progressDiagnostic'))$('#progressDiagnostic').onclick=startDiagnostic;
    if(oldResultCount142>0)$('#progressContent').insertAdjacentHTML('afterbegin','<p class="legacy-note-142">Đã khôi phục kết quả tổng hợp cũ. Chi tiết câu sai cần được bổ sung từ thiết bị học tập trước đây; các lượt mới được đồng bộ đầy đủ.</p>');
    if(rosterProtected()){$('#resetProgress').textContent='Tải lại hồ sơ trực tuyến';$('#resetProgress').className='btn ghost';const zone=$('#resetProgress').closest('.danger-zone');zone.querySelector('b').textContent='Hồ sơ trực tuyến';zone.querySelector('p').textContent='Tiến độ được lưu trên máy chủ. Tải lại để đồng bộ, không xóa dữ liệu học tập.';$('#resetProgress').onclick=()=>sync142();}else $('#resetProgress').onclick=()=>{if(confirm('Đặt lại toàn bộ tiến độ khối '+grade+'?')){state=STORE.reset(grade,profile.studentId||'');applyTheme();renderShell();renderProgress();}};show('progress');
  }

  function renderGuide(){
    const root=$('#guideContent');root.innerHTML=`<div class="section-head"><div><span class="eyebrow">HƯỚNG DẪN · PHIÊN BẢN v14.2</span><h2>Học theo năng lực và dữ liệu học tập</h2></div></div><div class="guide-grid"><div class="panel"><h3>Dành cho học sinh</h3><ol class="step-list"><li><b>Chọn Khối → chọn Lớp → chọn đúng Họ và tên</b>. Khối 10 sử dụng danh sách học sinh và mã 6 số do giáo viên cấp. Chờ thanh trạng thái báo đã đồng bộ hồ sơ.</li><li>Khi đổi thiết bị, đăng nhập cùng hồ sơ hoặc bấm <b>Đồng bộ ngay</b>. Nếu còn lượt chờ gửi, không xóa dữ liệu trình duyệt. Khối 11 chưa có danh sách xác thực nên tiến độ vẫn lưu cục bộ.</li><li>Nếu mới bắt đầu, làm <b>Đánh giá đầu vào 15 câu trong 15 phút</b> theo các mức độ có trong khối đang học.</li><li>Học theo Bài hoặc bấm <b>Luyện theo gợi ý</b> để website ưu tiên phần còn yếu.</li><li>Mỗi bài có ba trạng thái: <b>Thành thạo ≥80%</b>, <b>Đang củng cố 60–79%</b>, <b>Cần ôn &lt;60%</b>.</li><li>Câu sai chỉ được xoá khỏi sổ sau khi trả lời đúng lại ${RECOVERY_TARGET} lần.</li><li>Sau một giai đoạn ôn tập, làm <b>Đánh giá lại 15 câu trong 15 phút</b> để xem mức tiến bộ.</li><li>Trong mọi bài trắc nghiệm, có thể đổi đáp án trước khi nộp; đúng/sai và giải thích chỉ hiển thị sau khi nộp. <b>Thi thử 30 câu có 45 phút</b>.</li></ol></div><div class="panel"><h3>Dành cho giáo viên</h3><p>Phiên bản v14.2 xác thực học sinh theo <b>Khối → Lớp → Họ và tên → mã truy cập 6 số</b>. Các bài có tính giờ chỉ cho một lượt chính thức, thời gian và trạng thái lượt làm được kiểm soát ở Apps Script; các hoạt động luyện tập vẫn được làm lại để phục vụ củng cố kiến thức.</p><p class="notice">Website chính vẫn dùng URL Apps Script đang hoạt động. Sau khi cập nhật Apps Script, giáo viên chạy <b>setupV142()</b> một lần để tạo sheet Ho_so_hoc_tap. Mã truy cập và dữ liệu cũ được giữ nguyên.</p><p>${esc(course.note||'')}</p><p><a href="teacher-dashboard.html" target="_blank" rel="noopener">Mở Dashboard giáo viên (tùy chọn) →</a></p></div></div>`;
  }

  function search(q){
    q=q.trim().toLowerCase();const root=$('#searchResults');if(!q){root.innerHTML='';return;}
    const ls=course.lessons.filter(l=>(`${l.id} ${l.title} ${l.summary.join(' ')}`).toLowerCase().includes(q)).slice(0,8);
    root.innerHTML=ls.length?ls.map(l=>`<button data-search-lesson="${l.id}"><b>Bài ${l.id}. ${esc(l.title)}</b><small>${esc(topicBy(l.topic).name)}</small></button>`).join(''):'<div class="no-result">Không tìm thấy bài phù hợp.</div>';
    root.querySelectorAll('[data-search-lesson]').forEach(b=>b.onclick=()=>{root.innerHTML='';$('#searchInput').value='';openLesson(+b.dataset.searchLesson)});
  }

  function handleNav(n){if(quiz&&!quiz.submitted&&n!=='quiz'){alert('Hãy nộp bài trước khi chuyển mục.');show('quiz');return;}if(n==='wrong')renderWrong();else if(n==='progress')renderProgress();else if(n==='exam')startExam();else show(n);}
  // v14.2: lưu lượt chờ gửi theo mã riêng; chỉ thay cache sau phản hồi xác nhận.
  function key142(){return `${grade}:${profile.studentId||''}`;}
  function protected142(){return !!course&&rosterProtected()&&validStudentProfile(profile,grade);}
  function pending142(key=key142()){
    const prefix=`v142:pending:${key}:`,out=[];
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix)){try{out.push({key:k,...JSON.parse(localStorage.getItem(k))});}catch(e){}}}
    return out.sort((a,b)=>String(a.result.submittedAt).localeCompare(String(b.result.submittedAt)));
  }
  function status142(kind,message){
    const b=$('#syncBanner142');if(!b)return;
    b.hidden=!course||!validStudentProfile(profile,grade);b.dataset.status=kind;
    $('#syncText142').textContent=message;$('#syncStudent142').textContent=profile.name?`${profile.name} · ${profile.className}`:'Đổi học sinh';$('#syncNow142').hidden=!rosterProtected();$('#syncNow142').disabled=kind==='busy';
    const r=$('#resultSyncStatus');if(r&&rosterProtected())r.textContent=message;
  }
  function initSync142(){
    syncReady=false;oldResultCount142=0;syncKey=key142();
    if(!protected142()){status142('local','Hồ sơ trên thiết bị này · Khối chưa có danh sách xác thực');return;}
    try{
      const k=`v142:migration:${syncKey}`;
      if(!localStorage.getItem(k)){
        // Giữ nguyên bản sao trước lần đồng bộ đầu, kể cả khi mất mạng.
        const raw=localStorage.getItem(STORE.stateKey(grade,profile.studentId));
        localStorage.setItem(k,JSON.stringify({done:false,legacy:raw?JSON.parse(raw):null}));
      }
    }catch(e){status142('error','Không thể sao lưu hồ sơ trên thiết bị. Không xóa dữ liệu trình duyệt.');return;}
    sync142();
  }
  async function post142(action,body,identity){
    const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),35000);
    try{
      const data={action,...identity,...body};
      const response=await fetch(endpoint(),{method:'POST',mode:'cors',credentials:'omit',redirect:'follow',body:new URLSearchParams({payload:JSON.stringify(data)}),signal:ctrl.signal});
      if(!response.ok)throw new Error('HTTP '+response.status);
      const res=await response.json();if(typeof res.ok!=='boolean')throw new Error('Apps Script chưa hỗ trợ v14.2');return res;
    }finally{clearTimeout(t);}
  }
  function enqueue142(result,outcomes){
    const key=`v142:pending:${key142()}:${result.attemptId}`;
    // Không lưu token trong hàng chờ; lấy phiên hiện hành khi gửi.
    const safe={...result};delete safe.authToken;
    try{localStorage.setItem(key,JSON.stringify({result:safe,outcomes}));}catch(e){status142('error','Bộ nhớ thiết bị đầy. Không đóng trang; báo giáo viên để lưu kết quả.');return;}
    sync142();
  }
  async function sync142(){
    if(syncBusy||beginBusy||!protected142()||(quiz&&!quiz.submitted))return;
    if(!configured()){status142('error','Chưa cấu hình máy chủ đồng bộ.');return;}
    const key=key142(),migKey=`v142:migration:${key}`;let migration;
    try{migration=JSON.parse(localStorage.getItem(migKey)||'null');if(!migration){initSync142();return;}}catch(e){status142('error','Không đọc được bản sao hồ sơ cũ.');return;}
    syncBusy=true;status142('busy','Đang đồng bộ hồ sơ học tập…');
    const identity={grade:String(grade),className:profile.className,studentId:profile.studentId,authToken:profile.authToken};
    let rejected=0;
    try{
      // Gửi bản sao v14.1 đúng một lần trên mỗi thiết bị, không dùng cache đã đồng bộ làm bản sao cũ.
      const body={deviceId:deviceId(),...(migration.done?{}:{legacy:migration.legacy})};
      let res=null;
      if(!migration.done){
        res=await post142('profileSync',body,identity);
        if(!res.ok||res.version!=='14.2'||!res.state)throw new Error(res.message||'Máy chủ chưa được cập nhật v14.2.');
        migration.done=true;localStorage.setItem(migKey,JSON.stringify(migration));
      }
      let batch=pending142(key);
      while(batch.length){
        for(const item of batch){
          const ack=await post142('quizSync',{result:item.result,outcomes:item.outcomes},identity);
          if(!ack.ok){
            if(ack.code==='TEST'||ack.code==='INVALID'){
              localStorage.setItem(item.key.replace('v142:pending:','v142:rejected:'),JSON.stringify({result:item.result,outcomes:item.outcomes,message:ack.message}));localStorage.removeItem(item.key);rejected++;continue;
            }
            throw new Error(ack.message||'Chưa ghi được kết quả');
          }
          localStorage.removeItem(item.key);
          if(item.result.officialAttemptId)localStorage.removeItem(draftKey(item.result.officialAttemptId));
        }
        res=null;batch=pending142(key);
      }
      if(!res)res=await post142('profileSync',{deviceId:deviceId()},identity);
      if(!res.ok||res.version!=='14.2'||!res.state)throw new Error(res.message||'Chưa tải được hồ sơ mới');
      // Nếu tab khác vừa tạo lượt mới, không thay tiến độ đang có bằng bản máy chủ cũ.
      if(pending142(key).length){status142('error','Có lượt mới đang chờ gửi. Bấm Đồng bộ ngay.');return;}
      if(key!==key142())return;
      const theme=state.theme;state=STORE.normalize(res.state);state.theme=theme;STORE.save(grade,state,profile.studentId);
      oldResultCount142=Number(res.oldResultCount)||0;syncReady=true;renderShell();
      if($('#view-progress')?.classList.contains('active'))renderProgress();
      if($('#view-wrong')?.classList.contains('active'))renderWrong();
      // Bản ghi bị từ chối giữ trên thiết bị để giáo viên kiểm tra, không tính vào kết quả chính thức.
      const hasRejected=rejected||Object.keys(localStorage).some(k=>k.startsWith(`v142:rejected:${key}:`));
      status142(hasRejected?'error':'ok',hasRejected?'Hồ sơ đã tải; có lượt bị từ chối. Báo giáo viên kiểm tra.':`Đã đồng bộ hồ sơ · ${new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})}`);
    }catch(e){
      syncReady=false;
      status142('error',`Chưa đồng bộ · ${pending142(key).length} lượt chờ gửi. ${e.message==='Failed to fetch'||e.name==='AbortError'?'Kiểm tra mạng và thử lại.':String(e.message||'Thử lại.').slice(0,160)}`);
    }finally{syncBusy=false;}
  }

  function bind(){
    $$('#navLinks [data-nav]').forEach(a=>a.onclick=e=>{e.preventDefault();handleNav(a.dataset.nav)});
    $$('[data-home-nav]').forEach(a=>a.onclick=e=>{e.preventDefault();handleNav(a.dataset.homeNav)});
    $$('[data-switch-side]').forEach(b=>b.onclick=()=>selectGrade(b.dataset.switchSide));
    $('#menuBtn').onclick=()=>$('#navLinks').classList.toggle('open');
    $('#moreBtn').onclick=e=>{e.stopPropagation();$('#moreMenu').classList.toggle('open');$('#moreBtn').setAttribute('aria-expanded',$('#moreMenu').classList.contains('open')?'true':'false');};
    document.addEventListener('click',e=>{if(!e.target.closest('.more-nav'))$('#moreMenu')?.classList.remove('open');});
    $('#themeBtn').onclick=()=>{if(!state)return;state.theme=state.theme==='dark'?'light':'dark';save();applyTheme()};$('#studentBadge').onclick=()=>showStudentGate(true);$('#gateGrade').onchange=e=>{populateClassSelect(Number(e.target.value));populateStudentSelect(Number(e.target.value),$('#gateClass').value);$('#gateError').textContent='';};$('#gateClass').onchange=e=>{populateStudentSelect(Number($('#gateGrade').value),e.target.value);$('#gateError').textContent='';};if($('#gateStudent'))$('#gateStudent').onchange=()=>{$('#gateError').textContent='';};$('#gateSaveBtn').onclick=saveProfile;
    $('#courseBadge').onclick=showCourseGate;$('#switchCourseBtn').onclick=showCourseGate;$$('.course-choice').forEach(b=>b.onclick=()=>selectGrade(b.dataset.grade));
    $('#startBtn').onclick=()=>show('lessons');$('#adaptiveBtn').onclick=startAdaptive;$('#examBtn').onclick=startExam;$('#diagnosticBtn').onclick=startDiagnostic;$('#wrongBtn').onclick=renderWrong;$('#searchInput').addEventListener('input',e=>search(e.target.value));
  }
  bind();
  $('#syncNow142').onclick=()=>sync142();$('#syncStudent142').onclick=()=>showStudentGate(true);
  window.addEventListener('online',()=>sync142());
  window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('v142:pending:')){if(!quiz||quiz.submitted)sync142();}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync142();});
  setInterval(()=>{if(!document.hidden)sync142();},90000);
  if(grade&&COURSES[grade])selectGrade(grade);else showCourseGate();
})();
