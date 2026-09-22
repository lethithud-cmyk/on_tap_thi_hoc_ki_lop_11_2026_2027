window.STORE={
  profileKey:'tin_review_profile_v2',
  legacyStateKey:g=>`tin${g}_review_v2`,
  safeStudentId(id){return String(id||'').trim().replace(/[^0-9A-Za-z_-]/g,'_');},
  stateKey(g,studentId=''){
    const sid=this.safeStudentId(studentId);
    return sid?`tin${g}_review_v3_${sid}`:this.legacyStateKey(g);
  },
  defaults(){
    return {
      completedLessons:[],
      attempted:0,
      correct:0,
      wrongIds:[],
      wrongRecovery:{},
      lessonStats:{},
      levelStats:{},
      diagnosticHistory:[],
      examHistory:[],
      theme:'light'
    };
  },
  normalize(saved){
    const out={...this.defaults(),...(saved||{})};
    out.wrongRecovery=out.wrongRecovery||{};
    out.lessonStats=out.lessonStats||{};
    out.levelStats=out.levelStats||{};
    out.diagnosticHistory=Array.isArray(out.diagnosticHistory)?out.diagnosticHistory:[];
    out.examHistory=Array.isArray(out.examHistory)?out.examHistory:[];
    out.completedLessons=Array.isArray(out.completedLessons)?out.completedLessons:[];
    out.wrongIds=Array.isArray(out.wrongIds)?out.wrongIds:[];
    return out;
  },
  loadProfile(){
    const empty={grade:0,name:'',className:'',studentCode:'',studentId:''};
    try{return {...empty,...(JSON.parse(localStorage.getItem(this.profileKey))||{})};}
    catch(e){return empty;}
  },
  saveProfile(p){localStorage.setItem(this.profileKey,JSON.stringify(p));},
  load(g,studentId='',opts={}){
    try{
      const key=this.stateKey(g,studentId);
      let raw=localStorage.getItem(key);
      if(!raw&&studentId&&opts&&opts.migrateLegacy){
        const legacyRaw=localStorage.getItem(this.legacyStateKey(g));
        if(legacyRaw){
          raw=legacyRaw;
          localStorage.setItem(key,legacyRaw);
        }
      }
      return this.normalize(raw?JSON.parse(raw):{});
    }catch(e){return this.defaults();}
  },
  save(g,d,studentId=''){localStorage.setItem(this.stateKey(g,studentId),JSON.stringify(d));},
  reset(g,studentId=''){localStorage.removeItem(this.stateKey(g,studentId));return this.defaults();}
};
