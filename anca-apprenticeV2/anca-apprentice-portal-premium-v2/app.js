const STORAGE_KEY = 'anca_apprentice_portal_premium_v2';
const SESSION_USER_KEY = 'anca_apprentice_portal_current_user';
const today = () => new Date().toISOString().slice(0,10);
const nowText = () => new Date().toLocaleString('th-TH');
const seed = {
  users:[{username:'admin',password:'admin123',role:'admin',name:'Admin',apprenticeId:null},{username:'jessada',password:'112233',role:'user',name:'Jessada Sukprajam',apprenticeId:1},{username:'teerawat',password:'112233',role:'user',name:'Teerawat Poopaeng',apprenticeId:null}],
  apprentices:[
    {id:1,name:'Jessada Sukprajam',position:'Apprentice',year:1,department:'Electrical Assembly',area:'Wire Loom Assembly',startDate:'2026-03-01',age:22,supervisor:'Teerawat Poopaeng',photo:'',profilePassword:'112233',bio:'Apprentice specialising in wire loom assembly, electrical troubleshooting, linear assembly process and safety improvement.',skills:[['Wire Loom Assembly',82],['Electrical Troubleshooting',64],['Safety Procedure',92],['Linear Assembly',58]],files:[{title:'Electrical Assembly Training Plan',version:'v1.0',date:'2026-06-15',url:'#'}],notes:[{by:'Admin',date:'2026-06-15',text:'Completed basic safety induction. Continue practice on quality check and wire label standard.'}]},
    {id:2,name:'Pollawat Phumak',position:'Apprentice',year:2,department:'Production',area:'Linear Assembly',startDate:'2025-02-10',age:23,supervisor:'Production Trainer',photo:'',profilePassword:'1234',bio:'Focused on linear assembly, standard work and process improvement.',skills:[['Linear Assembly',78],['Quality Check',72],['Safety Procedure',86],['5S Standard',74]],files:[],notes:[]},
    {id:3,name:'Sittiporn Subsorn',position:'Apprentice',year:3,department:'Electrical Assembly',area:'Machine Wiring',startDate:'2024-01-20',age:24,supervisor:'Electrical Supervisor',photo:'',profilePassword:'1234',bio:'Working on machine wiring, electrical panel preparation and issue support.',skills:[['Machine Wiring',84],['PLC Basic',60],['Troubleshooting',71],['Safety Procedure',90]],files:[],notes:[]},
    {id:4,name:'Narin Chaiya',position:'Apprentice',year:4,department:'Assembly',area:'Final Inspection',startDate:'2023-02-01',age:25,supervisor:'Assembly Supervisor',photo:'',profilePassword:'1234',bio:'Final year apprentice supporting inspection, troubleshooting and production readiness.',skills:[['Final Inspection',84],['Troubleshooting',78],['5S Leadership',82],['Training Support',76]],files:[],notes:[]},
    {id:5,name:'Kritsana Wong',position:'Apprentice',year:1,department:'Sheet Metal',area:'Fabrication Support',startDate:'2026-04-01',age:21,supervisor:'Fabrication Trainer',photo:'',profilePassword:'1234',bio:'Learning fabrication process, 5S and basic quality checks.',skills:[['5S Standard',70],['Safety Procedure',82],['Basic Fabrication',52]],files:[],notes:[]},
    {id:6,name:'Anucha S.',position:'Apprentice',year:2,department:'Electrical Assembly',area:'Cabinet Assembly',startDate:'2025-03-11',age:22,supervisor:'Electrical Trainer',photo:'',profilePassword:'1234',bio:'Supporting electrical cabinet assembly and wiring documentation.',skills:[['Cabinet Assembly',76],['Drawing Reading',69],['Safety Procedure',88]],files:[],notes:[]}
  ],
  requests:[
    {id:1,no:'REQ-2026-0001',type:'Training',title:'ขออบรม PLC Basic',description:'ต้องการเพิ่มความรู้ PLC สำหรับงาน Electrical Assembly',sender:'Jessada Sukprajam',assignedTo:'Admin',status:'NON START',date:'2026-06-15'},
    {id:2,no:'REQ-2026-0002',type:'PPE',title:'ขอถุงมือกันบาด',description:'ใช้สำหรับงาน wire loom ใกล้ขอบโลหะ',sender:'Pollawat Phumak',assignedTo:'Admin',status:'IN PROGRESS',date:'2026-06-14'},
    {id:3,no:'REQ-2026-0003',type:'Issue',title:'พื้นที่จัดเก็บสายไฟไม่พอ',description:'ต้องการปรับปรุง shelf และ label location',sender:'Sittiporn Subsorn',assignedTo:'Admin',status:'DONE',date:'2026-06-13'},
    {id:4,no:'REQ-2026-0004',type:'Profile',title:'อัปเดตพื้นที่ทำงาน',description:'ย้ายไป Cabinet Assembly ชั่วคราว',sender:'Anucha S.',assignedTo:'',status:'NON START',date:'2026-06-12'}
  ],
  take5:[
    {date:'2026-06-15',area:'Electrical Assembly',task:'Install wire loom',hazard:'Sharp bracket edge',risk:'Medium',control:'Wear cut-resistant gloves and deburr edge',user:'Jessada Sukprajam'},
    {date:'2026-06-14',area:'Production',task:'Move trolley',hazard:'Vehicle movement',risk:'Low',control:'Use walkway and maintain clear communication',user:'Pollawat Phumak'},
    {date:'2026-06-13',area:'Cabinet Assembly',task:'Electrical test preparation',hazard:'High voltage electricity',risk:'High',control:'Apply lock-out tag-out and supervisor verification',user:'Anucha S.'}
  ],
  fiveS:[
    {date:'2026-06-15',area:'Electrical Assembly',auditor:'Jessada',score:88,comment:'Improve cable label storage'},
    {date:'2026-06-14',area:'Production',auditor:'Supervisor',score:79,comment:'Clean unused fixture area'},
    {date:'2026-06-13',area:'Assembly',auditor:'Admin',score:92,comment:'Good standard'},
    {date:'2026-06-12',area:'Sheet Metal',auditor:'5S Team',score:84,comment:'Mark trolley parking location'}
  ],
  auditLogs:[{time:'2026-06-15 09:00',user:'System',action:'Premium UI demo data created'}]
};
let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') || structuredClone(seed);
state.currentUser = JSON.parse(sessionStorage.getItem(SESSION_USER_KEY) || 'null');
// Migration for older saved demo data
state.apprentices.forEach(a=>{ if(!('profilePassword' in a)) a.profilePassword = a.id===1 ? 'user123' : '1234'; a.files = (a.files||[]).filter(f=>f.title !== 'Safety Induction Plan'); });
let selectedProfileId = null;
let take5Hitboxes = [];
let fiveSHitboxes = [];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const save = () => {
  const persistentState = { ...state, currentUser: null };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(persistentState));
};
const saveSessionUser = () => {
  sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(state.currentUser || null));
};
const role = () => state.currentUser?.role || 'guest';
const isGuest = () => role() === 'guest';

const REQUEST_STATUS_OPTIONS=['NON START','IN PROGRESS','DONE'];
const isAdmin = () => role()==='admin';
const canEdit = a => isAdmin() || (role()==='user' && state.currentUser.apprenticeId===a.id);
const canEditRequestStatus = r => isAdmin() || (state.currentUser?.name && r.assignedTo && state.currentUser.name===r.assignedTo);
const statusClass = s => String(s||'').trim().toUpperCase().replace(/\s+/g,'-').replace(/[^A-Z0-9\-_]/g,'');
const API_BASE = (() => {
  const host = window.location.hostname;
  if (host === '127.0.0.1' || host === 'localhost') {
    return `${window.location.protocol}//${host}:3000/api`;
  }
  return `${window.location.origin}/api`;
})();
const regularProfileCodePattern = /^[A-Za-z0-9_-]+-\d{4}$/;
const adminProtectedCodePattern = /^admin(?:-\d{4})?$/i;
function isRegularProfileCode(codeName) {
  return regularProfileCodePattern.test(codeName);
}
function isProtectedAdminCode(codeName) {
  return adminProtectedCodePattern.test(String(codeName || ''));
}
async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  return await res.json();
}

async function loadPortalDataFromServer() {
  try {
    const [requestsRes, take5Res, fiveSRes] = await Promise.all([
      fetchJson(`${API_BASE}/requests`),
      fetchJson(`${API_BASE}/take5`),
      fetchJson(`${API_BASE}/five-s`),
    ]);

    if (requestsRes.success && Array.isArray(requestsRes.data)) {
      state.requests = requestsRes.data;
    }
    if (take5Res.success && Array.isArray(take5Res.data)) {
      state.take5 = take5Res.data;
    }
    if (fiveSRes.success && Array.isArray(fiveSRes.data)) {
      state.fiveS = fiveSRes.data;
    }
    save();
  } catch (error) {
    console.warn('Portal API unavailable:', error);
  }
}

async function loadApprenticesFromServer() {
  try {
    const data = await fetchJson(`${API_BASE}/apprentices`);
    if (!data.success || !Array.isArray(data.data)) return;
    const apprentices = data.data.map((a) => ({
      ...a,
      skills: Array.isArray(a.skills) ? a.skills : [],
      files: Array.isArray(a.files) ? a.files : [],
      notes: Array.isArray(a.notes) ? a.notes : [],
    }));
    const adminUsers = state.users.filter((u) => u.role === 'admin');
    const userAccounts = apprentices.map((a) => ({
      username: a.username,
      password: a.profilePassword || '1234',
      role: 'user',
      name: a.name,
      apprenticeId: a.id,
    }));
    state.apprentices = apprentices;
    state.users = [...adminUsers, ...userAccounts];
    save();
    renderAll();
  } catch (error) {
    console.warn('Apprentice API unavailable:', error);
  }
}

async function saveApprenticeToServer(apprentice) {
  const url = apprentice.id ? `${API_BASE}/apprentices/${apprentice.id}` : `${API_BASE}/apprentices`;
  const method = apprentice.id ? 'PUT' : 'POST';
  return fetchJson(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(apprentice),
  });
}

async function loadCarouselImages() {
  try {
    const data = await fetchJson(`${API_BASE}/images`);
    if (!data.success) {
      console.error('Error loading carousel images:', data.error || 'Unknown error');
      return null;
    }
    if (!Array.isArray(data.data)) {
      return null;
    }
    return data.data.map((image) => image.url);
  } catch (error) {
    console.error('Error loading carousel images:', error);
    return null;
  }
}
async function saveCarouselImage(file) {
  const form = new FormData();
  form.append('image', file);
  const data = await fetchJson(`${API_BASE}/images`, {
    method: 'POST',
    body: form,
  });
  return data;
}
async function deleteCarouselImage(filename) {
  const data = await fetchJson(`${API_BASE}/images?filename=${encodeURIComponent(filename)}`, {
    method: 'DELETE',
  });
  return data;
}
function getCarouselFilename(src) {
  if (!src) return '';
  return src.split('/').pop().split('?')[0];
}
function notify(message, type='info', duration=4200) {
  const container = document.getElementById('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${message}</span><button type="button" class="toast-close">×</button>`;
  toast.querySelector('.toast-close').onclick = () => toast.remove();
  container.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}
function toastAction(message, type='info') {
  log(message);
  notify(message, type);
}
async function getCodeByName(codeName) {
  const data = await fetchJson(`${API_BASE}/codes?code_name=${encodeURIComponent(codeName)}`);
  return data.success && Array.isArray(data.data) && data.data.length > 0 ? data.data[0] : null;
}
async function createNeonCode(codeName, codeValue) {
  const response = await fetchJson(`${API_BASE}/codes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code_name: codeName, code_value: codeValue, created_by: state.currentUser?.name || 'admin' })
  });

  if (!response.success && response.error && response.error.includes('code_name already exists')) {
    const existing = await getCodeByName(codeName);
    if (existing) {
      return updateNeonCode(existing.id, undefined, codeValue);
    }
  }

  return response;
}
async function updateNeonCode(codeId, codeName, codeValue) {
  const body = { updated_by: state.currentUser?.name || 'admin' };
  if (codeName) body.code_name = codeName;
  if (codeValue) body.code_value = codeValue;
  return fetchJson(`${API_BASE}/codes/${codeId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}
async function deleteNeonCodeByName(codeName) {
  const code = await getCodeByName(codeName);
  if (!code) return { success: false, error: 'code not found' };
  return fetchJson(`${API_BASE}/codes/${code.id}`, { method: 'DELETE' });
}
function formatApprenticeChanges(oldA,newA){
  const fields=[
    ['name','Name'],['position','Position'],['year','Year'],['department','Department'],['area','Area'],['startDate','Start Date'],['age','Age'],['supervisor','Supervisor'],['photo','Photo URL'],['bio','Bio']
  ];
  return fields.reduce((changes,[key,label])=>{
    if(oldA[key] !== newA[key]) changes.push(label);
    return changes;
  },[]);
}
function log(action){state.auditLogs.unshift({time:nowText(),user:state.currentUser?.name||'Guest',action});save();renderAll();}
const pageInfo={dashboard:['หน้าหลัก','ภาพรวม Apprentice, Request, Take 5 และ 5 S'],apprentices:['Apprentice','รายชื่อและโปรไฟล์ Apprentice'],requests:['ระบบรีเควส','ส่งและติดตาม request'],take5:['Take 5','บันทึกความปลอดภัยก่อนเริ่มงาน'],fiveS:['5 S','ตรวจประเมินและติดตามคะแนน 5 S'],admin:['Admin','Admin Control Centre']};

$$('.nav-item').forEach(b=>b.onclick=()=>showPage(b.dataset.page));
$('#loginBtn').onclick=()=>$('#loginDialog').showModal();
$('#logoutBtn').onclick=()=>{const userName = state.currentUser?.name || 'Guest'; state.currentUser=null;save();saveSessionUser();showPage('dashboard');renderAll(); toastAction(`ออกจากระบบ ${userName} เรียบร้อย`, 'info');};
$('#backToApprentices').onclick=()=>showPage('apprentices');
$('#addApprenticeBtn').onclick=()=>openApprenticeForm();
$('#manageProfilesBtn').onclick=()=>openManageProfiles();
$('#searchInput').oninput=renderProfiles; $('#yearFilter').onchange=renderProfiles;
$('#globalSearch').oninput=e=>{showPage('apprentices');$('#searchInput').value=e.target.value;renderProfiles();};

$('#loginForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const fd=new FormData(e.target);
  const username=fd.get('username');
  const password=fd.get('password');
  try {
    const res = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if(!data.success){
      $('#loginError').textContent = data.error || 'Username หรือ Password ไม่ถูกต้อง';
      notify(data.error || 'Username หรือ Password ไม่ถูกต้อง', 'error');
      return;
    }
    state.currentUser = {
      username,
      role: data.data.role,
      name: data.data.name || username,
      apprenticeId: null
    };
    save();
    saveSessionUser();
    $('#loginDialog').close();
    e.target.reset();
    $('#loginError').textContent='';
    renderAll();
    log(`Logged in as ${state.currentUser.role}`);
    notify(`เข้าสู่ระบบสำเร็จในฐานะ ${state.currentUser.name}`, 'success');
  } catch(err) {
    console.error('Login error', err);
    $('#loginError').textContent = 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์';
    notify('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์', 'error');
  }
});
$('#requestForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const fd=new FormData(e.target);
  const payload = {
    type: fd.get('type'),
    title: fd.get('title'),
    description: fd.get('description'),
    sender: state.currentUser?.name || 'Guest',
    assignedTo: fd.get('assignedTo') || '',
    status: 'NON START',
    date: today(),
  };
  try {
    const response = await fetchJson(`${API_BASE}/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถส่ง Request ได้', 'error');
      return;
    }
    const created = response.data;
    state.requests.unshift({ ...created, no: `REQ-2026-${String(created.id).padStart(4, '0')}` });
    save();
    e.target.reset();
    log(`Created request ${created.id}`);
    notify(`ส่ง Request ${created.id} แล้ว`, 'success');
    renderAll();
  } catch (err) {
    console.error('Request save error', err);
    notify('เกิดข้อผิดพลาดขณะส่ง Request', 'error');
  }
});
$('#requestDateSort')?.addEventListener('change', renderRequests);$('#requestAssigneeFilter')?.addEventListener('change', renderRequests);$('#take5Form').addEventListener('submit',async e=>{
  e.preventDefault();
  if(isGuest()){ notify('Guest สามารถดู Take 5 ได้เท่านั้น กรุณาเข้าสู่ระบบเพื่อบันทึกข้อมูล', 'warning'); return; }
  const fd=new FormData(e.target);
  const payload = {
    date: today(),
    area: fd.get('area'),
    task: fd.get('task'),
    hazard: fd.get('hazard'),
    risk: fd.get('risk'),
    control: fd.get('control'),
    user: state.currentUser?.name || 'Guest',
  };
  try {
    const response = await fetchJson(`${API_BASE}/take5`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถบันทึก Take 5 ได้', 'error');
      return;
    }
    state.take5.unshift(response.data);
    save();
    e.target.reset();
    log('Added Take 5 record');
    notify('บันทึก Take 5 สำเร็จ', 'success');
    renderAll();
  } catch (err) {
    console.error('Take 5 save error', err);
    notify('เกิดข้อผิดพลาดขณะบันทึก Take 5', 'error');
  }
});
$('#fiveSForm').addEventListener('submit',async e=>{
  e.preventDefault();
  if(isGuest()){ notify('Guest สามารถดู 5 S ได้เท่านั้น กรุณาเข้าสู่ระบบเพื่อบันทึกข้อมูล', 'warning'); return; }
  const fd=new FormData(e.target);
  const score=Math.max(0,Math.min(100,Number(fd.get('score')||0)));
  const payload = {
    date: today(),
    area: fd.get('area'),
    auditor: fd.get('auditor'),
    scoredBy: fd.get('scoredBy'),
    score,
    comment: '',
  };
  try {
    const response = await fetchJson(`${API_BASE}/five-s`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถบันทึก 5S ได้', 'error');
      return;
    }
    state.fiveS.unshift(response.data);
    save();
    e.target.reset();
    log(`Added 5S audit for ${payload.area} with score ${score}`);
    notify('บันทึก 5S สำเร็จ', 'success');
    renderAll();
  } catch (err) {
    console.error('5S save error', err);
    notify('เกิดข้อผิดพลาดขณะบันทึก 5S', 'error');
  }
});
$('#apprenticeForm').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!isAdmin()) return;
  const fd=new FormData(e.target);
  const id=Number(fd.get('id'))||undefined;
  const old = id ? state.apprentices.find(a=>a.id===id) : null;
  const username=(fd.get('username')||'').trim();
  const password=(fd.get('password')||'').trim();
  if(!username){ notify('กรุณาใส่ Username สำหรับ Apprentice', 'warning'); return; }
  if(!id && !password){ notify('กรุณาใส่ Password สำหรับ Apprentice', 'warning'); return; }
  const savedPassword = password || old?.profilePassword || '1234';
  const data={
    username,
    profilePassword: savedPassword,
    name:fd.get('name'),
    position:fd.get('position'),
    year:Number(fd.get('year')),
    department:fd.get('department'),
    area:fd.get('area'),
    startDate:fd.get('startDate'),
    age:Number(fd.get('age')),
    supervisor:fd.get('supervisor'),
    photo:fd.get('photo'),
    bio:fd.get('bio'),
    skills: old?.skills || [],
    files: old?.files || [],
    notes: old?.notes || [],
  };

  try {
    const response = await saveApprenticeToServer(id ? { ...data, id } : data);
    if (!response.success) {
      notify(response.error || 'ไม่สามารถบันทึก Apprentice ได้', 'error');
      return;
    }

    const saved = response.data;
    const existingIndex = state.apprentices.findIndex(a=>a.id===saved.id);
    if(existingIndex >= 0){
      state.apprentices[existingIndex] = {
        ...state.apprentices[existingIndex],
        ...saved,
        skills: saved.skills || state.apprentices[existingIndex].skills || [],
        files: saved.files || state.apprentices[existingIndex].files || [],
        notes: saved.notes || state.apprentices[existingIndex].notes || [],
      };
      const userIndex = state.users.findIndex(u=>u.apprenticeId===saved.id);
      if(userIndex >= 0){
        state.users[userIndex] = { username: saved.username, password: saved.profilePassword || '1234', role:'user', name: saved.name, apprenticeId: saved.id };
      } else {
        state.users.push({ username: saved.username, password: saved.profilePassword || '1234', role:'user', name: saved.name, apprenticeId: saved.id });
      }
      log(`Updated apprentice ${saved.name}`);
    } else {
      state.apprentices.push({ ...saved, skills: saved.skills||[], files: saved.files||[], notes: saved.notes||[] });
      state.users.push({ username: saved.username, password: saved.profilePassword || '1234', role:'user', name: saved.name, apprenticeId: saved.id });
      log(`Created apprentice ${saved.name}`);
    }

    save();
    $('#apprenticeDialog').close();
    renderAll();
    notify(`บันทึก Apprentice ${saved.name} สำเร็จ`, 'success');
  } catch (err) {
    console.error('Apprentice save error', err);
    notify('เกิดข้อผิดพลาดขณะบันทึก Apprentice', 'error');
  }
});

$('#profilePhotoForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const fd=new FormData(e.target);
  const id=Number(fd.get('profileId'));
  const a=state.apprentices.find(x=>x.id===id);
  if(!a) return;
  const ownerUser=state.users.find(u=>u.apprenticeId===id);
  const correctPassword=ownerUser?.password || a.profilePassword || '1234';
  if(fd.get('ownerPassword')!==correctPassword){ $('#photoError').textContent='รหัสเจ้าของโปรไฟล์ไม่ถูกต้อง'; return; }
  const file=e.target.elements.photoFile.files[0];
  let photoUrl=(fd.get('photoUrl')||'').trim();
  if(file){ photoUrl=await fileToDataUrl(file); }
  if(!photoUrl){ $('#photoError').textContent='กรุณาใส่ URL หรือเลือกรูปภาพ'; return; }
  a.photo=photoUrl;
  $('#profilePhotoDialog').close();
  e.target.reset();
  $('#photoError').textContent='';
  log(`Updated profile photo for ${a.name}`);
});

// Handle percent input changes for skills (admin only)
document.addEventListener('change', e=>{
  const input = e.target.closest('.skill-percent-input'); if(!input) return;
  if(!isAdmin()){ alert('ต้องเป็น admin เท่านั้น'); return; }
  const id = Number(input.dataset.profileId); const idx = Number(input.dataset.skillIndex);
  let v = Number(input.value); if(isNaN(v)) v = 0; v = Math.max(0, Math.min(100, Math.round(v)));
  const a = state.apprentices.find(x=>x.id===id); if(!a) return;
  a.skills[idx][1] = v; save(); log(`Updated skill ${a.skills[idx][0]} to ${v}% for ${a.name}`); renderProfileDetail(id); enhanceProfileSkillControls(id);
});

function showPage(page){
  if(page==='admin' && !isAdmin()){ page='dashboard'; }
  $$('.page').forEach(p=>p.classList.remove('active'));
  $('#'+page+'Page').classList.add('active');
  $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
  $('#pageTitle').textContent=pageInfo[page][0];
  $('#pageSubtitle').textContent=pageInfo[page][1];
  renderAll();
}
window.showPage=showPage;
function renderAll(){renderAuth();renderDashboard();renderProfiles();renderRequests();renderTake5();renderFiveS();renderAdmin();renderRequestAssigneeOptions();if(selectedProfileId){renderProfileDetail(selectedProfileId); enhanceProfileSkillControls(selectedProfileId);} } 
function renderAuth(){
  $$('.admin-only').forEach(el=>el.classList.toggle('hidden',!isAdmin()));
  $$('.nav-item[data-page="take5"], .nav-item[data-page="fiveS"]').forEach(el=>el.classList.toggle('hidden', isGuest()));
  const chip=$('#loginStatus');
  if(!state.currentUser){
    chip.textContent='Guest';
    chip.className='user-chip guest';
    $('#loginBtn').classList.remove('hidden');
    $('#logoutBtn').classList.add('hidden');
    return;
  }
  chip.textContent=state.currentUser.role==='admin'?'Admin':state.currentUser.name;
  chip.className='user-chip '+(isAdmin()?'admin':'user');
  $('#loginBtn').classList.add('hidden');
  $('#logoutBtn').classList.remove('hidden');
}
function metric(label,value,sub){return `<article class="metric-card"><small>${label}</small><strong>${formatNumber(value)}</strong><span>${sub}</span></article>`}
function renderDashboard(){
  const y=n=>state.apprentices.filter(a=>a.year===n).length;
  const pending=state.requests.filter(r=>!['DONE'].includes(r.status)).length;
  const avg5s=Math.round(state.fiveS.reduce((a,b)=>a+b.score,0)/Math.max(1,state.fiveS.length));
  const sortedRecentRequests = sortRequests(state.requests,'desc');
  $('#metricCards').innerHTML=
    metric('Apprentice ทั้งหมด',state.apprentices.length,'Active profile records')+
    metric('Year 1 / 2 / 3 / 4',`${y(1)} / ${y(2)} / ${y(3)} / ${y(4)}`,'Training level matrix')+
    metric('Open Requests',pending,'Non Done requests')+
    metric('5 S Average',avg5s+'%','Overall area score');
  $('#recentRequests').innerHTML = sortedRecentRequests.slice(0,5).map(r=>{
    const viewBtn = `<button class="btn ghost compact" onclick="openRequestDialog(${r.id})">ดู</button>`;
    const delBtn = isAdmin()?` <button class="btn dark compact" onclick="deleteRequest(${r.id})">ลบ</button>`:'';
    return `<tr><td>${r.no}</td><td><b>${r.title}</b></td><td>${r.sender}</td><td>${r.assignedTo||'-'}</td><td><span class="status ${statusClass(r.status)}">${r.status}</span></td><td>${r.date}</td><td>${viewBtn}${delBtn}</td></tr>`;
  }).join('');
  registerChartAnimation('yearChart',['Year 1','Year 2','Year 3','Year 4'],[y(1),y(2),y(3),y(4)],['#d50032','#111317','#0076bd','#00a56a']);
  const st=['NON START','IN PROGRESS','DONE'];
  registerChartAnimation('requestChart',st,st.map(s=>state.requests.filter(r=>r.status===s).length),['#0076bd','#f59e0b','#00a56a']);
  const monthlyTake5=getMonthlyTake5Data();
  registerChartAnimation('take5Chart',monthlyTake5.months,monthlyTake5.data,['#0076bd','#00a8e1','#0050a0','#00b0f0','#0076bd','#00a8e1','#0050a0','#00b0f0','#0076bd','#00a8e1','#0050a0','#00b0f0'],()=>{
    const c=document.getElementById('take5Chart');
    if(!c) return;
    const rect=c.getBoundingClientRect();
    const pad=38, h=rect.height, w=rect.width, max=Math.max(1,...monthlyTake5.data)*1.2, bw=(w-pad*2)/monthlyTake5.data.length-16;
    take5Hitboxes=monthlyTake5.data.map((v,i)=>{const x=pad+i*(bw+16),bh=(v/max)*(h-78),y=h-42-bh;return {x,y,w:bw,h:bh,label:monthlyTake5.months[i],value:v};});
  });
  drawFiveSMonthlyChart();
  take5CanvasReady();
  fiveSCanvasReady();
}
function renderProfiles(){const q=($('#searchInput')?.value||'').toLowerCase();const yf=$('#yearFilter')?.value||'all';const list=state.apprentices.filter(a=>(yf==='all'||String(a.year)===yf)&&[a.name,a.department,a.area,a.position].join(' ').toLowerCase().includes(q));$('#profileGrid').innerHTML=list.map(a=>`<article class="profile-card"><div class="profile-cover"></div><div class="profile-photo">${a.photo?`<img src="${a.photo}" alt="${a.name}" style="width:100%;height:100%;object-fit:cover">`:initials(a.name)}</div><h3>${a.name}</h3><p>${a.position}</p><div class="tag-row"><span class="tag red">Year ${a.year}</span><span class="tag blue">${a.department}</span><span class="tag green">${a.area}</span></div><div style="display:flex;gap:8px;width:100%"><button class="btn red" style="flex:1" onclick="openProfile(${a.id})">View Profile</button>${isAdmin()?`<button class="btn dark" style="flex:1" onclick="deleteApprenticeQuick(${a.id})">ลบ</button>`:`<div style="flex:1"></div>`}</div></article>`).join('');}
function initials(name){return name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();}
function escapeHtmlAttribute(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function formatNumber(v){
  if(typeof v === 'number') return v.toLocaleString();
  if(typeof v === 'string' && v.match(/^\d{4,}(?:\.\d+)?$/)) return Number(v).toLocaleString();
  return v;
}
window.openProfile=id=>{selectedProfileId=id;renderProfileDetail(id);try{if(typeof enhanceProfileSkillControls==='function') enhanceProfileSkillControls(id);}catch(e){} if(isAdmin()){const pa=document.querySelector('.photo-actions');const associatedUser = state.users.find(u=>u.apprenticeId===id);const canDeleteProfile = associatedUser?.role !== 'admin';if(pa && canDeleteProfile && !pa.querySelector('.delete-profile')){const btn=document.createElement('button');btn.className='btn dark delete-profile';btn.textContent='ลบโปรไฟล์';btn.onclick=()=>deleteApprentice(id);pa.appendChild(btn);} }showPage('profile');};

// Quick delete from profile card grid
window.deleteApprenticeQuick=id=>{const a=state.apprentices.find(x=>x.id===id);if(!a) return;const associatedUser = state.users.find(u=>u.apprenticeId===id);if(associatedUser?.role==='admin'){notify('ไม่สามารถลบโปรไฟล์ admin ได้', 'warning');return;} if(!confirm(`ลบโปรไฟล์ ${a.name} และข้อมูลที่เกี่ยวข้อง ใช่หรือไม่?`)) return; deleteApprentice(id); renderProfiles(); };

function renderProfileDetail(id){const a=state.apprentices.find(x=>x.id===id);if(!a)return;$('#profileDetail').innerHTML=`<aside class="profile-side"><div class="profile-side-top"></div><div class="profile-side-body"><div class="profile-photo">${a.photo?`<img src="${a.photo}" alt="${a.name}" style="width:100%;height:100%;object-fit:cover">`:initials(a.name)}</div><h2>${a.name}</h2><p class="muted">${a.position} • Year ${a.year}</p><div class="info-list"><div class="info-row"><b>Department</b><span>${a.department}</span></div><div class="info-row"><b>Current Area</b><span>${a.area}</span></div><div class="info-row"><b>Start Date</b><span>${a.startDate}</span></div><div class="info-row"><b>Age</b><span>${a.age}</span></div><div class="info-row"><b>Supervisor</b><span>${a.supervisor}</span></div></div><div class="photo-actions">${(isAdmin() || state.currentUser?.apprenticeId===a.id)?`<button class="btn red" onclick="openProfilePhotoDialog(${a.id})">เปลี่ยนรูปโปรไฟล์</button>`:''}${isAdmin()?`<button class="btn ghost" onclick="openApprenticeForm(${a.id})">แก้ไขข้อมูล Admin</button>`:''}</div><p class="owner-edit-note">การเปลี่ยนรูปต้องใส่รหัสของเจ้าของโปรไฟล์ก่อนเสมอ</p></div></aside><section class="profile-main"><article class="card"><div class="card-head"><div><h3>Profile Summary</h3><p>${canEdit(a)?'Can edit':'View only'}</p></div><span class="pill red">Active</span></div><p>${a.bio||'-'}</p>${isAdmin()?`<div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" onclick="openBioEdit(${a.id})">แก้ไข Bio</button></div>`:''}</article><article class="card"><div class="card-head"><div><h3>Training Plan PDF</h3><p>เอกสารแผนการฝึก</p></div><span class="pill black">Documents</span></div><div class="training-grid">${(a.files||[]).filter(f=>f.title!=='Safety Induction Plan').map((f,fileIndex)=>`<div class="file-card"><b>📄 ${f.title}</b><p class="muted">${f.version} • ${f.date}</p><div class="file-card-actions"><a href="${f.url}" target="_blank">Download</a>${isAdmin()?`<button class="btn dark compact delete-training-file" data-profile-id="${a.id}" data-file-index="${fileIndex}" data-file-title="${escapeHtmlAttribute(f.title)}">ลบ</button>`:''}</div></div>`).join('')||'<p class="muted">ยังไม่มีไฟล์ Training Plan</p>'}</div>${isAdmin()?`<div class="file-action-row"><button class="btn red full" onclick="promptAddTrainingFile(${a.id})">+ เพิ่มไฟล์</button></div>`:''}</article><article class="card"><div class="card-head"><div><h3>Skill Progress</h3><p>Training skill matrix</p></div></div>${(a.skills||[]).map(s=>`<div class="progress-line"><div class="label"><span>${s[0]}</span><span>${s[1]}%</span></div><div class="bar"><i style="width:${s[1]}%"></i></div></div>`).join('')||'<p class="muted">ยังไม่มีข้อมูล skill</p>'}</article><article class="card"><div class="card-head"><div><h3>Admin Notes / Comments</h3><p>Training history and feedback</p></div></div>${(a.notes||[]).map(n=>`<div class="file-card"><b>${n.by}</b><p class="muted">${n.date}</p><p>${n.text}</p></div>`).join('')||'<p class="muted">ยังไม่มี comment</p>'}${isAdmin()?`<div style="margin-top:12px"><textarea class="field" id="noteText" placeholder="เพิ่ม comment"></textarea><button class="btn red" style="margin-top:10px" onclick="addNote(${a.id})">+ เพิ่ม Comment</button></div>`:''}</article></section>`;}
window.openApprenticeForm=id=>{
  if(!isAdmin()) return;
  const f=$('#apprenticeForm');
  if(id){
    f.reset();
    const a=state.apprentices.find(x=>x.id===id);
    const user=state.users.find(u=>u.apprenticeId===id);
    if(a){
      f.elements.id.value = id;
      Object.entries(a).forEach(([k,v])=>{if(f.elements[k]&&typeof v!=='object') f.elements[k].value=v;});
    }
    if(user){
      f.elements.username.value = user.username || '';
      f.elements.password.value = user.password || a?.profilePassword || '';
    }
  } else {
    f.reset();
    f.elements.id.value = '';
  }
  $('#apprenticeDialog').showModal();
};

// Manage profiles dialog (admin)
window.openManageProfiles=()=>{if(!isAdmin())return;renderManageList();$('#manageProfilesDialog').showModal();};
function renderManageList(){const el=$('#manageList');el.innerHTML=state.apprentices.map(a=>{const associatedUser = state.users.find(u=>u.apprenticeId===a.id);const disableDelete = associatedUser?.role==='admin';return `<div class="manage-item"><div class="manage-meta"><strong>${a.name}</strong><div class="manage-sub">${a.position} • Year ${a.year} • ${a.department}</div></div><div class="manage-actions"><button class="btn ghost" onclick="openApprenticeForm(${a.id})">แก้ไข</button>${disableDelete?`<button class="btn ghost" disabled style="opacity:0.5;cursor:not-allowed">ลบไม่ได้</button>`:`<button class="btn dark" onclick="deleteApprentice(${a.id})">ลบ</button>`}</div></div>`}).join('');}

window.deleteApprentice=async id=>{if(!isAdmin())return;const a=state.apprentices.find(x=>x.id===id);if(!a) return;const associatedUser = state.users.find(u=>u.apprenticeId===id);if(associatedUser?.role==='admin'){notify('ไม่สามารถลบโปรไฟล์ admin ได้', 'warning');return;} if(!confirm(`ลบโปรไฟล์ ${a.name} และข้อมูลที่เกี่ยวข้อง ใช่หรือไม่?`)) return; const name=a.name; const username=associatedUser?.username;
  // Delete code from Neon database
  if(username){
    const codeName = `${username}-${new Date().getFullYear()}`;
    try {
      const listRes = await fetch(`http://localhost:3000/api/codes?code_name=${encodeURIComponent(codeName)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      const listData = await listRes.json();
      if(listData.success && listData.data.length>0){
        const codeId = listData.data[0].id;
        const deleteRes = await fetch(`http://localhost:3000/api/codes/${codeId}`, { method: 'DELETE' });
        const deleteData = await deleteRes.json();
        if(deleteData.success) {
          log(`Deleted code ${codeName} from Neon`);
        }
      }
    } catch(err) {
      console.error('Error deleting code from Neon:', err);
    }
  }
  // remove apprentice record
  state.apprentices = state.apprentices.filter(x=>x.id!==id);
  // remove any user accounts linked to this apprentice
  state.users = state.users.filter(u=>u.apprenticeId!==id);
  // remove related requests / take5 / fiveS entries that reference this person's name
  state.requests = state.requests.filter(r=>r.sender!==name);
  state.take5 = state.take5.filter(t=>t.user!==name);
  state.fiveS = state.fiveS.filter(s=>s.auditor!==name);
  save(); log(`Deleted apprentice ${name} and related data`);
  // refresh UI
  renderAll(); renderManageList(); $('#manageProfilesDialog').close(); };

window.openProfilePhotoDialog=id=>{
  const a=state.apprentices.find(x=>x.id===id); if(!a) return;
  const f=$('#profilePhotoForm'); f.reset(); f.elements.profileId.value=id; f.elements.photoUrl.value=a.photo?.startsWith('data:')?'':(a.photo||''); $('#photoError').textContent='';
  $('#profilePhotoDialog').showModal();
};

// Manage Codes Dialog (Admin)
window.openManageCodesDialog=async ()=>{
  if(!isAdmin()) return;
  try {
    const res = await fetch('http://localhost:3000/api/codes');
    const data = await res.json();
    if(data.success){
      const html = data.data.map(code=>{
        const protectedCode = isProtectedAdminCode(code.code_name);
        return `
        <div style="padding:8px;border-bottom:1px solid #eee;display:flex;justify-content:space-between;align-items:center">
          <div>
            <strong>${code.code_name}</strong><br>
            <small>สร้างโดย: ${code.created_by} | ${code.created_at.slice(0,10)}</small>
          </div>
          <div style="display:flex;gap:4px">
            <button class="btn ghost" onclick="editCodeForm('${code.id}','${code.code_name}')" style="padding:4px 8px;font-size:12px">แก้ไข</button>
            ${protectedCode ? `<button class="btn ghost" disabled style="opacity:0.5;cursor:not-allowed;padding:4px 8px;font-size:12px">ลบไม่ได้</button>` : `<button class="btn dark" onclick="deleteCodeById(${code.id})" style="padding:4px 8px;font-size:12px">ลบ</button>`}
          </div>
        </div>
      `}).join('');
      $('#codesList').innerHTML = html || '<p style="padding:8px;color:#999">ไม่มีรหัส</p>';
    }
  } catch(err) {
    console.error('Error loading codes:', err);
    $('#codesList').innerHTML = '<p style="color:red">Error loading codes</p>';
  }
  $('#codeForm').reset();
  $('#codeId').value = '';
  $('#manageCodesDialog').showModal();
};

window.editCodeForm = async (id, codeName) => {
  $('#codeId').value = id;
  $('#codeName').value = codeName;
  $('#codeValue').value = '';
  $('#codeValue').focus();
};

window.deleteCodeById = async (id) => {
  if(!confirm('ลบรหัสนี้ ใช่หรือไม่?')) return;
  try {
    const res = await fetch(`http://localhost:3000/api/codes/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if(data.success) {
      log(`Deleted code ${data.data.code_name}`);
      notify(`ลบรหัส ${data.data.code_name} สำเร็จ`, 'success');
      await openManageCodesDialog();
    } else {
      notify('ลบไม่สำเร็จ: ' + data.error, 'error');
    }
  } catch(err) {
    console.error('Error deleting code:', err);
    notify('Error deleting code', 'error');
  }
};

window.saveCodeForm = async () => {
  const codeName = $('#codeName').value.trim();
  const codeValue = $('#codeValue').value.trim();
  const codeId = $('#codeId').value;

  if(!codeName || !codeValue) {
    notify('กรุณาใส่ code_name และ รหัส', 'warning');
    return;
  }

  try {
    let res;
    if(codeId){
      // Update
      res = await fetch(`http://localhost:3000/api/codes/${codeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code_value: codeValue,
          updated_by: state.currentUser?.name || 'admin'
        })
      });
    } else {
      // Create
      res = await fetch('http://localhost:3000/api/codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code_name: codeName,
          code_value: codeValue,
          created_by: state.currentUser?.name || 'admin'
        })
      });
    }
    const data = await res.json();
    if(data.success){
      log(`${codeId ? 'Updated' : 'Created'} code ${codeName}`);
      await openManageCodesDialog();
    } else {
      alert('บันทึกไม่สำเร็จ: ' + data.error);
    }
  } catch(err) {
    console.error('Error saving code:', err);
    alert('Error saving code');
  }
};

function fileToDataUrl(file){
  return new Promise((resolve,reject)=>{ const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file); });
}

window.promptAddTrainingFile=id=>{const input=$('#trainingPdfFile');if(!input)return;input.value='';input.dataset.profileId=id;input.click();};
window.deleteTrainingFile=(id,title,fileIndex)=>{if(!isAdmin())return;const a=state.apprentices.find(x=>x.id===id);if(!a)return;const file=a.files[fileIndex];if(!file)return; if(!confirm(`ลบไฟล์ "${file.title}" หรือไม่?`)) return; a.files.splice(fileIndex,1);save();log(`Deleted training file ${file.title} from ${a.name}`);notify(`ลบไฟล์ ${file.title} จาก ${a.name} เรียบร้อย`, 'success');renderProfileDetail(id);};
window.addNote=id=>{const text=$('#noteText').value.trim();if(!text)return;const a=state.apprentices.find(x=>x.id===id);a.notes.unshift({by:state.currentUser.name,date:today(),text});log(`Added profile comment to ${a.name}`);};

// Admin skill controls: add / delete buttons and editable percent inputs (delegated handlers)
function enhanceProfileSkillControls(id){
  const container = document.getElementById('profileDetail'); if(!container) return;
  const a = state.apprentices.find(x=>x.id===id); if(!a) return;
  const cards = container.querySelectorAll('article.card'); let skillCard = null;
  cards.forEach(c=>{ const h = c.querySelector('.card-head h3'); if(h && h.textContent.trim()==='Skill Progress') skillCard = c; });
  if(!skillCard) return;
  const head = skillCard.querySelector('.card-head');
  if(isAdmin() && head && !head.querySelector('.add-skill')){
    const btn = document.createElement('button'); btn.className='btn ghost add-skill'; btn.dataset.profileId = id; btn.textContent = '+ เพิ่มทักษะ'; head.appendChild(btn);
  }
  const lines = skillCard.querySelectorAll('.progress-line');
  lines.forEach((line, idx)=>{
    const labelSpans = line.querySelectorAll('.label span');
    const percentSpan = labelSpans[1];
    if(isAdmin()){
      if(!line.querySelector('.skill-percent-input')){
        const input = document.createElement('input'); input.type='number'; input.min=0; input.max=100; input.className='skill-percent-input'; input.dataset.profileId = id; input.dataset.skillIndex = idx; input.value = Number(a.skills[idx][1]||0);
        if(percentSpan) percentSpan.replaceWith(input);
      }
      if(!line.querySelector('.delete-skill')){
        const del = document.createElement('button'); del.className='btn dark compact delete-skill'; del.dataset.profileId = id; del.dataset.skillIndex = idx; del.textContent='ลบ'; line.appendChild(del);
      }
    } else {
      if(line.querySelector('.skill-percent-input')){
        const val = a.skills[idx] ? a.skills[idx][1] : 0; const span = document.createElement('span'); span.textContent = val + '%'; line.querySelector('.skill-percent-input').replaceWith(span);
      }
      const d = line.querySelector('.delete-skill'); if(d) d.remove();
    }
  });
}

document.addEventListener('click', e=>{
  const addBtn = e.target.closest('.add-skill');
  if(addBtn){ if(!isAdmin()) return; const id=Number(addBtn.dataset.profileId); const name = prompt('ชื่อทักษะใหม่'); if(!name) return; let pct = prompt('เปอร์เซนต์เริ่มต้น (0-100)', '50'); pct = Math.max(0, Math.min(100, Number(pct)||0)); const a = state.apprentices.find(x=>x.id===id); a.skills.unshift([name,pct]); save(); log(`Added skill ${name} to ${a.name}`); renderProfileDetail(id); enhanceProfileSkillControls(id); return; }
  const delBtn = e.target.closest('.delete-skill');
  if(delBtn){ if(!isAdmin()) return; const id=Number(delBtn.dataset.profileId); const idx=Number(delBtn.dataset.skillIndex); const a = state.apprentices.find(x=>x.id===id); const name = a.skills[idx] ? a.skills[idx][0] : 'skill'; if(!confirm(`ลบทักษะ ${name} หรือไม่?`)) return; a.skills.splice(idx,1); save(); log(`Removed skill ${name} from ${a.name}`); renderProfileDetail(id); enhanceProfileSkillControls(id); return; }
  const btn=e.target.closest('.delete-training-file');if(!btn) return;const profileId=Number(btn.dataset.profileId);const fileIndex=Number(btn.dataset.fileIndex);deleteTrainingFile(profileId,btn.dataset.fileTitle,fileIndex);
});

function initTrainingUpload(){const input=$('#trainingPdfFile');if(!input)return;input.addEventListener('change', async e=>{const file=e.target.files[0];if(!file)return;if(file.type!=='application/pdf'){alert('ไฟล์ต้องเป็น PDF เท่านั้น');e.target.value='';return;}const id=Number(e.target.dataset.profileId);const a=state.apprentices.find(x=>x.id===id);if(!a)return;const title=file.name.replace(/\.pdf$/i,'');try{const url=await fileToDataUrl(file);a.files.unshift({title,version:'v1.0',date:today(),url});save();log(`Uploaded training file ${title} to ${a.name}`);renderProfileDetail(id);}catch(err){alert('ไม่สามารถอัปโหลดไฟล์ได้');}finally{e.target.value='';}});}

// Edit bio
window.openBioEdit=id=>{const a=state.apprentices.find(x=>x.id===id);if(!a)return;$('#bioEdit').value=a.bio||'';$('#bioEdit').dataset.apprenticeId=id;$('#editBioDialog').showModal();};
window.saveBioEdit=()=>{const id=Number($('#bioEdit').dataset.apprenticeId);const a=state.apprentices.find(x=>x.id===id);if(!a)return;a.bio=$('#bioEdit').value;save();log(`Updated bio for ${a.name}`);renderProfileDetail(id);$('#editBioDialog').close();};

function renderRequests(){
  const sortOrder = $('#requestDateSort')?.value || 'desc';
  const assigneeFilter = $('#requestAssigneeFilter')?.value || '';
  const filtered = assigneeFilter ? state.requests.filter(r=>r.assignedTo===assigneeFilter) : state.requests;
  const list = sortRequests(filtered, sortOrder);
  $('#requestTable').innerHTML = list.map(r=>{
    const canChange = canEditRequestStatus(r);
    const statusOptions = REQUEST_STATUS_OPTIONS.map(s=>`<option value="${s}" ${s===r.status?'selected':''}>${s}</option>`).join('');
    const statusSelect = `<select class="field" onchange="changeRequestStatus(${r.id},this.value)" ${canChange?'':'disabled'}>${statusOptions}</select>`;
    const statusCell = `<div>${statusSelect}</div>`;
    const assignees = ['Admin', ...state.apprentices.map(a=>a.name)];
    const assigneeOptions = assignees.map(name=>`<option value="${escapeHtmlAttribute(name)}" ${name===r.assignedTo?'selected':''}>${name}</option>`).join('');
    const assignedCell = isAdmin() ? `<select class="field" onchange="changeRequestAssignee(${r.id},this.value)"><option value="">ไม่ระบุ</option>${assigneeOptions}</select>` : `<span>${r.assignedTo||'-'}</span>`;
    const control = isAdmin() ? `<button class="btn dark compact" onclick="deleteRequest(${r.id})">ลบ</button>` : '';
    const view = `<button class="btn ghost compact" onclick="openRequestDialog(${r.id})">ดู</button>`;
    return `<tr><td>${r.no}</td><td>${r.type}</td><td><b>${r.title}</b><br><span class="muted">${r.description}</span></td><td>${r.sender}</td><td>${assignedCell}</td><td>${statusCell}</td><td>${view} ${control}</td></tr>`;
  }).join('');
}

function renderRequestAssigneeOptions(){
  const select = $('#assignedToSelect');
  const filter = $('#requestAssigneeFilter');
  const assignees = ['Admin', ...state.apprentices.map(a=>a.name)];
  if(select){
    select.innerHTML = `<option value="">- เลือกผู้ดูแล -</option>` + assignees.map(name=>`<option value="${escapeHtmlAttribute(name)}">${name}</option>`).join('');
  }
  if(filter){
    filter.innerHTML = `<option value="">ทุกคน</option>` + assignees.map(name=>`<option value="${escapeHtmlAttribute(name)}">${name}</option>`).join('');
  }
}

// Open request detail dialog and wire delete action
window.openRequestDialog = (id) => {
  const r = state.requests.find(x=>x.id===id); if(!r) return;
  const el = $('#requestDetailContent');
  el.innerHTML = `
    <div style="display:grid;gap:8px">
      <div><b>เลขที่:</b> ${r.no}</div>
      <div><b>ประเภท:</b> ${r.type}</div>
      <div><b>หัวข้อ:</b> ${r.title}</div>
      <div><b>รายละเอียด:</b> <div class="muted">${r.description}</div></div>
      <div><b>ผู้ส่ง:</b> ${r.sender}</div>
      <div><b>ผู้ดูแล:</b> ${r.assignedTo||'-'}</div>
      <div><b>สถานะ:</b> <span class="status ${statusClass(r.status)}">${r.status}</span></div>
      <div><b>วันที่:</b> ${r.date}</div>
    </div>`;
  const deleteBtn = $('#requestDeleteBtn'); if(deleteBtn){ deleteBtn.onclick = ()=>deleteRequest(id); }
  $('#requestDetailDialog').showModal();
};

window.deleteRequest = async (id) => {
  if(!isAdmin()){ alert('ต้องเป็น admin เท่านั้น'); return; }
  const r = state.requests.find(x=>x.id===id); if(!r) return;
  if(!confirm(`ลบ request ${r.no} - ${r.title} หรือไม่?`)) return;
  try {
    const response = await fetchJson(`${API_BASE}/requests/${id}`, { method: 'DELETE' });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถลบ Request ได้', 'error');
      return;
    }
    state.requests = state.requests.filter(x=>x.id!==id);
    save(); log(`Deleted request ${r.no}`);
    renderAll();
    try{ $('#requestDetailDialog').close(); }catch(e){}
    notify('ลบ Request เรียบร้อย', 'success');
  } catch (err) {
    console.error('Delete request error', err);
    notify('เกิดข้อผิดพลาดขณะลบ Request', 'error');
  }
};
window.changeRequestStatus=async (id,status)=>{const r=state.requests.find(x=>x.id===id);if(!r || !canEditRequestStatus(r)) return; try { const response = await fetchJson(`${API_BASE}/requests/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r, status, assignedTo: r.assignedTo || '', date: r.date }) }); if (!response.success) { notify(response.error || 'ไม่สามารถอัปเดตสถานะได้', 'error'); return; } r.status=status; save(); log(`Changed ${r.no} status to ${status}`); renderRequests(); notify('อัปเดตสถานะเรียบร้อย', 'success'); } catch (err) { console.error('Change request status error', err); notify('เกิดข้อผิดพลาดขณะอัปเดตสถานะ', 'error'); }};
window.changeRequestAssignee=async (id,assignee)=>{const r=state.requests.find(x=>x.id===id);if(!r || !isAdmin()) return; try { const response = await fetchJson(`${API_BASE}/requests/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...r, assignedTo: assignee, date: r.date }) }); if (!response.success) { notify(response.error || 'ไม่สามารถอัปเดตผู้ดูแลได้', 'error'); return; } r.assignedTo = assignee; save(); log(`Assigned ${r.no} to ${assignee||'unassigned'}`); renderRequests(); notify('อัปเดตผู้ดูแลเรียบร้อย', 'success'); } catch (err) { console.error('Change request assignee error', err); notify('เกิดข้อผิดพลาดขณะอัปเดตผู้ดูแล', 'error'); }};
function sortRequests(list,order){return [...list].sort((a,b)=>order==='asc'?new Date(a.date)-new Date(b.date):new Date(b.date)-new Date(a.date));}
function getMonthlyTake5Data(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const currentYear=2026;
  const monthCounts=Array(12).fill(0);
  state.take5.forEach(t=>{
    if(!t.date) return;
    const d=new Date(t.date);
    if(d.getFullYear()===currentYear) monthCounts[d.getMonth()]++;
  });
  return {months,data:monthCounts};
}
function getYearlyTake5Goal(){
  const totalApprentices=state.apprentices.length;
  const recordsPerApprenticePerYear=2;
  const monthsInYear=12;
  const requiredTotal=totalApprentices*recordsPerApprenticePerYear;
  const recordsPerMonth=Math.round(requiredTotal/monthsInYear);
  const currentTotal=state.take5.length;
  const remaining=Math.max(0,requiredTotal-currentTotal);
  const percentComplete=Math.round((currentTotal/requiredTotal)*100);
  return {totalApprentices,requiredTotal,currentTotal,remaining,percentComplete,recordsPerMonth};
}
function getMonthly5SData(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const currentYear=2026;
  const monthScores=Array(12).fill(0);
  const monthCounts=Array(12).fill(0);
  state.fiveS.forEach(f=>{
    if(!f.date) return;
    const d=new Date(f.date);
    if(d.getFullYear()===currentYear){
      const m=d.getMonth();
      monthScores[m]+=f.score;
      monthCounts[m]++;
    }
  });
  const monthAverages=monthScores.map((total,i)=>monthCounts[i]>0?Math.round(total/monthCounts[i]):0);
  return {months,data:monthAverages};
}
function renderTake5(){
  $('#take5Table').innerHTML=state.take5.map((t,i)=>{
    const actions = isAdmin() ? `<td><button class="btn ghost compact" onclick="editTake5Entry(${i})">แก้ไข</button> <button class="btn dark compact" onclick="deleteTake5Entry(${i})">ลบ</button></td>` : '<td>-</td>';
    return `<tr><td>${t.date}</td><td>${t.area}</td><td>${t.task}</td><td><b>${t.hazard}</b><br><span class="muted">${t.control}</span></td><td class="risk ${t.risk}">${t.risk}</td><td>${t.user}</td>${actions}</tr>`;
  }).join('');
  $('#take5Form').classList.toggle('hidden', isGuest());
  $('#take5GuestNotice').classList.toggle('hidden', !isGuest());
  const monthlyData=getMonthlyTake5Data();
  drawLine('take5MonthlyChart',monthlyData.months,monthlyData.data);
  const goal=getYearlyTake5Goal();
  const statusClass=goal.percentComplete>=100?'complete':goal.percentComplete>=50?'ontrack':'behind';
  const statusText=goal.percentComplete>=100?'✓ ตามเป้าหมาย':goal.percentComplete>=50?'◐ ทำได้เป็นไปตามแผน':'✗ ต้องเพิ่มบันทึก';
  $('#take5GoalContent').innerHTML=`
    <div style="padding:0 6px">
      <div style="display:grid;gap:10px;margin-bottom:20px">
        <div><small style="color:#737b88">Apprentice ทั้งหมด</small><strong style="font-size:32px">${goal.totalApprentices}</strong></div>
        <div><small style="color:#737b88">เป้าหมายต่อคน (2 ต่อปี)</small><strong style="font-size:24px">${goal.requiredTotal}</strong><span style="color:#737b88;font-size:13px"> เรื่อง/ปี</span></div>
      </div>
      <div style="padding:14px;background:linear-gradient(135deg,#f0f1f3,#fafbfc);border-radius:16px;margin-bottom:20px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <b style="font-size:13px">ความคืบหน้า</b>
          <span style="color:var(--red);font-weight:900">${goal.currentTotal} / ${goal.requiredTotal}</span>
        </div>
        <div style="height:12px;background:rgba(255,255,255,.8);border-radius:999px;overflow:hidden;border:1px solid rgba(17,19,23,.08)">
          <div style="height:100%;background:linear-gradient(90deg,var(--red),#ff6a82);width:${Math.min(100,goal.percentComplete)}%;transition:width .3s ease;border-radius:999px"></div>
        </div>
        <div style="text-align:right;margin-top:8px;font-size:13px;font-weight:900;color:var(--red)">${goal.percentComplete}%</div>
      </div>
      <div style="padding:12px;background:linear-gradient(135deg,#fff5f7,#ffe8ed);border-radius:16px;border:1px solid rgba(213,0,50,.16)">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
          <span style="font-size:20px">${statusText.charAt(0)}</span>
          <b style="color:var(--red)">${statusText.substring(2)}</b>
        </div>
        <p style="margin:8px 0 0;font-size:13px;color:var(--muted);line-height:1.45">
          ${goal.remaining>0?`ต้องการ <strong>${goal.remaining}</strong> เรื่องอีก เพื่อให้ครบเป้าหมายประจำปี (${Math.round(goal.remaining/goal.recordsPerMonth || 0)} เดือน)`:`ยอดเยี่ยม! ทำได้ครบเป้าหมายประจำปี!`}
        </p>
      </div>
    </div>
  `;
}
function renderFiveS(){
  $('#fiveSTable').innerHTML=state.fiveS.map((x,i)=>{
    const actions = isAdmin() ? `<td><button class="btn ghost compact" onclick="editFiveSEntry(${i})">แก้ไข</button> <button class="btn dark compact" onclick="deleteFiveSEntry(${i})">ลบ</button></td>` : '<td>-</td>';
    return `<tr><td>${x.date}</td><td>${x.area}</td><td>${x.auditor}</td><td>${x.scoredBy||'-'}</td><td><b>${x.score}%</b></td><td>${x.comment||'-'}</td>${actions}</tr>`;
  }).join('');
  $('#fiveSForm').classList.toggle('hidden', isGuest());
  $('#fiveSGuestNotice').classList.toggle('hidden', !isGuest());
  renderFiveSPageChart();
}
async function editFiveSEntry(index){
  if(!isAdmin()) return;
  const entry = state.fiveS[index]; if(!entry) return;
  const area = prompt('แก้ไขพื้นที่ / Area', entry.area);
  if(area===null) return;
  const auditor = prompt('แก้ไขผู้ตรวจ', entry.auditor);
  if(auditor===null) return;
  const scoredBy = prompt('แก้ไขชื่อผู้ลงคะแนน', entry.scoredBy || '');
  if(scoredBy===null) return;
  const scoreInput = prompt('แก้ไขคะแนน 0-100', entry.score);
  if(scoreInput===null) return;
  const score = Math.max(0,Math.min(100,Number(scoreInput)||0));
  const comment = prompt('แก้ไข Comment', entry.comment || '');
  if(comment===null) return;
  const payload = { area, auditor, scoredBy, score, comment, date: entry.date };
  try {
    const response = await fetchJson(`${API_BASE}/five-s/${entry.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถแก้ไข 5S ได้', 'error');
      return;
    }
    Object.assign(entry, response.data);
    save();
    log(`Edited 5S audit for ${entry.area} to ${entry.score}%`);
    renderFiveS();
    notify('แก้ไข 5S สำเร็จ', 'success');
  } catch (err) {
    console.error('Edit 5S error', err);
    notify('เกิดข้อผิดพลาดขณะแก้ไข 5S', 'error');
  }
}
async function deleteFiveSEntry(index){
  if(!isAdmin()) return;
  const entry = state.fiveS[index]; if(!entry) return;
  if(!confirm(`ลบรายการ 5S ของพื้นที่ ${entry.area} วันที่ ${entry.date} หรือไม่?`)) return;
  try {
    const response = await fetchJson(`${API_BASE}/five-s/${entry.id}`, { method: 'DELETE' });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถลบ 5S ได้', 'error');
      return;
    }
    state.fiveS.splice(index,1);
    save();
    log(`Deleted 5S audit for ${entry.area} (${entry.date})`);
    renderFiveS();
    notify('ลบ 5S เรียบร้อย', 'success');
  } catch (err) {
    console.error('Delete 5S error', err);
    notify('เกิดข้อผิดพลาดขณะลบ 5S', 'error');
  }
}
async function editTake5Entry(index){
  if(!isAdmin()) return;
  const entry = state.take5[index]; if(!entry) return;
  const date = prompt('แก้ไขวันที่', entry.date);
  if(date===null) return;
  const area = prompt('แก้ไขพื้นที่', entry.area);
  if(area===null) return;
  const task = prompt('แก้ไขงาน', entry.task);
  if(task===null) return;
  const hazard = prompt('แก้ไข Hazard', entry.hazard);
  if(hazard===null) return;
  const riskOptions = ['Low','Medium','High'];
  const riskInput = prompt(`แก้ไข Risk (${riskOptions.join('/')})`, entry.risk);
  if(riskInput===null) return;
  const risk = riskOptions.includes(riskInput) ? riskInput : entry.risk;
  const control = prompt('แก้ไข Control measure', entry.control);
  if(control===null) return;
  const user = prompt('แก้ไขชื่อผู้บันทึก', entry.user);
  if(user===null) return;
  const payload = { date, area, task, hazard, risk, control, user };
  try {
    const response = await fetchJson(`${API_BASE}/take5/${entry.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถแก้ไข Take 5 ได้', 'error');
      return;
    }
    Object.assign(entry, response.data);
    save();
    log(`Edited Take 5 record for ${entry.area} (${entry.date})`);
    renderTake5();
    notify('แก้ไข Take 5 สำเร็จ', 'success');
  } catch (err) {
    console.error('Edit Take 5 error', err);
    notify('เกิดข้อผิดพลาดขณะแก้ไข Take 5', 'error');
  }
}
async function deleteTake5Entry(index){
  if(!isAdmin()) return;
  const entry = state.take5[index]; if(!entry) return;
  if(!confirm(`ลบบันทึก Take 5 ของ${entry.area} วันที่ ${entry.date} หรือไม่?`)) return;
  try {
    const response = await fetchJson(`${API_BASE}/take5/${entry.id}`, { method: 'DELETE' });
    if (!response.success) {
      notify(response.error || 'ไม่สามารถลบ Take 5 ได้', 'error');
      return;
    }
    state.take5.splice(index,1);
    save();
    log(`Deleted Take 5 record for ${entry.area} (${entry.date})`);
    renderTake5();
    notify('ลบ Take 5 เรียบร้อย', 'success');
  } catch (err) {
    console.error('Delete Take 5 error', err);
    notify('เกิดข้อผิดพลาดขณะลบ Take 5', 'error');
  }
}
function renderFiveSPageChart(){
  const list = state.fiveS.slice(0,6);
  const labels = list.map(x=>x.area || 'No area');
  const values = list.map(x=>x.score);
  registerChartAnimation('fiveSPageChart',labels,values,['#0076bd','#00a56a','#f59e0b','#d50032','#a40028','#111317']);
}
function renderAdmin(){$('#auditLogTable').innerHTML=state.auditLogs.slice(0,30).map(l=>`<tr><td>${l.time}</td><td>${l.user}</td><td>${l.action}</td></tr>`).join('');}

function drawFiveSMonthlyChart(){
  const monthly5S=getMonthly5SData();
  const labels=monthly5S.months;
  const values=monthly5S.data;
  const c=document.getElementById('fiveSChart'); if(!c) return;
  registerChartAnimation('fiveSChart',labels,values,['#d50032','#0076bd','#00a56a','#f59e0b','#111317','#d50032'],()=>{
    const rect=c.getBoundingClientRect(); const pad=38,h=rect.height,w=rect.width,max=Math.max(1,...values)*1.2,bw=(w-pad*2)/values.length-16;
    fiveSHitboxes=values.map((v,i)=>{const x=pad+i*(bw+16),bh=(v/max)*(h-78),y=h-42-bh;return {x,y,w:bw,h:bh,label:labels[i],value:v};});
  });
}
const take5CanvasReady=()=>{
  const c=document.getElementById('take5Chart'); const tip=document.getElementById('take5Tooltip');
  if(!c || !tip || c.dataset.tooltipReady) return;
  c.dataset.tooltipReady='1';
  c.addEventListener('mousemove',e=>{
    const r=c.getBoundingClientRect(); const x=e.clientX-r.left; const y=e.clientY-r.top;
    const hit=take5Hitboxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
    if(!hit){tip.style.display='none';return;}
    tip.innerHTML=`<strong>${hit.label} 2026</strong><span>จำนวน Take 5 เดือนนี้: ${hit.value}</span>`;
    tip.style.display='block'; tip.style.left=Math.min(x+14,r.width-165)+'px'; tip.style.top=Math.max(8,y-48)+'px';
  });
  c.addEventListener('mouseleave',()=>tip.style.display='none');
};

const fiveSCanvasReady=()=>{
  const c=document.getElementById('fiveSChart'); const tip=document.getElementById('fiveSTooltip');
  if(!c || !tip || c.dataset.tooltipReady) return;
  c.dataset.tooltipReady='1';
  c.addEventListener('mousemove',e=>{
    const r=c.getBoundingClientRect(); const x=e.clientX-r.left; const y=e.clientY-r.top;
    const hit=fiveSHitboxes.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
    if(!hit){tip.style.display='none';return;}
    tip.innerHTML=`<strong>${hit.label} 2026</strong><span>คะแนน 5 S เดือนนี้: ${hit.value}%</span>`;
    tip.style.display='block'; tip.style.left=Math.min(x+14,r.width-165)+'px'; tip.style.top=Math.max(8,y-48)+'px';
  });
  c.addEventListener('mouseleave',()=>tip.style.display='none');
};

const chartAnimationQueue = {};
let chartAnimationFrameId = null;
const chartAnimationObserver = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const id = entry.target.id;
      const queued = chartAnimationQueue[id];
      if(queued){
        queued.visible = true;
        startChartAnimation(id);
        chartAnimationObserver.unobserve(entry.target);
      }
    }
  });
},{threshold:0.18});
function registerChartAnimation(id, labels, values, colors, onComplete){
  const c = document.getElementById(id);
  if(!c) return;
  chartAnimationQueue[id] = {labels, values, colors, progress:0, startTime:null, duration:850, onComplete};
  const rect = c.getBoundingClientRect();
  if(rect.height > 0 && rect.width > 0 && rect.top < window.innerHeight && rect.bottom > 0){
    startChartAnimation(id);
  } else {
    chartAnimationObserver.observe(c);
  }
}
function startChartAnimation(id){
  const entry = chartAnimationQueue[id];
  if(!entry || entry.progress >= 1) return;
  if(!entry.startTime) entry.startTime = performance.now();
  if(!chartAnimationFrameId) chartAnimationFrameId = requestAnimationFrame(stepChartAnimations);
}
function stepChartAnimations(timestamp){
  chartAnimationFrameId = null;
  let running = false;
  Object.entries(chartAnimationQueue).forEach(([id, entry])=>{
    const c = document.getElementById(id);
    if(!c) return;
    if(entry.progress >= 1){
      drawBar(id, entry.labels, entry.values, entry.colors, 1);
      if(typeof entry.onComplete === 'function') entry.onComplete();
      delete chartAnimationQueue[id];
      return;
    }
    if(entry.startTime === null) entry.startTime = timestamp;
    const elapsed = timestamp - entry.startTime;
    const progress = Math.min(1, elapsed / entry.duration);
    entry.progress = progress;
    drawBar(id, entry.labels, entry.values, entry.colors, progress);
    if(progress < 1){
      running = true;
    } else {
      if(typeof entry.onComplete === 'function') entry.onComplete();
      delete chartAnimationQueue[id];
    }
  });
  if(running){
    chartAnimationFrameId = requestAnimationFrame(stepChartAnimations);
  }
}
function drawBar(id,labels,values,colors,progress=1){
  const c=document.getElementById(id);if(!c)return;const dpr=window.devicePixelRatio||1;const rect=c.getBoundingClientRect();c.width=rect.width*dpr;c.height=rect.height*dpr;const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,rect.width,rect.height);const pad=38,h=rect.height,w=rect.width,max=Math.max(1,...values)*1.2,bw=(w-pad*2)/values.length-16;ctx.font='12px Arial';values.forEach((v,i)=>{const x=pad+i*(bw+16),fullBh=(v/max)*(h-78),bh=fullBh*progress,y=h-42-bh;const g=ctx.createLinearGradient(0,y,0,y+bh);g.addColorStop(0,colors[i%colors.length]);g.addColorStop(1,'rgba(17,19,23,.78)');ctx.fillStyle=g;roundRect(ctx,x,y,bw,bh,10);ctx.fill();if(progress>=0.98){ctx.fillStyle='#111317';ctx.font='bold 13px Arial';ctx.fillText(v,x+bw/2-4,y-8);}ctx.fillStyle='#737b88';ctx.font='12px Arial';ctx.fillText(String(labels[i]).slice(0,12),x,h-14);});}
function drawLine(id,labels,values){const c=document.getElementById(id);if(!c)return;const dpr=window.devicePixelRatio||1;const rect=c.getBoundingClientRect();c.width=rect.width*dpr;c.height=rect.height*dpr;const ctx=c.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,rect.width,rect.height);const pad=40,h=rect.height,w=rect.width,max=Math.max(1,...values)*1.2;const pts=values.map((v,i)=>[pad+i*((w-pad*2)/(values.length-1)),h-42-(v/max)*(h-78)]);ctx.strokeStyle='rgba(213,0,50,.16)';ctx.lineWidth=12;ctx.lineCap='round';ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();ctx.strokeStyle='#d50032';ctx.lineWidth=4;ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();pts.forEach((p,i)=>{ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1],7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d50032';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#737b88';ctx.font='12px Arial';ctx.fillText(labels[i],p[0]-10,h-14);});}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}

const defaultCarouselImageSources = [
  'img/fileUpload1718767031.jpg',
  'img/generated_image_1781148003611.png',
  'img/generated_image_1781148896360.png',
  'img/generated_image_1781151974001.png',
  'img/generated_image_1781152662444.png',
  'img/generated_image_1781152881570.png',
  'img/generated_image_1781153273405.png'
];
let carouselImageSources = [];
let carouselCurrentIndex = 0;
let carouselPaused = false;
let carouselTimeoutId = null;
const carouselFadeDuration = 400;
const carouselDisplayDuration = 3000;

async function initCarousel() {
  const remoteImages = await loadCarouselImages();
  if (remoteImages === null) {
    carouselImageSources = defaultCarouselImageSources;
  } else {
    carouselImageSources = remoteImages;
  }
  carouselCurrentIndex = 0;
  if (carouselImageSources.length) {
    startCarousel();
  } else {
    const img = $('#carouselImg');
    const counter = $('#carouselCounter');
    if (img) img.src = '';
    if (counter) counter.textContent = '0/0';
  }
}

function setCarouselImage(src){
  const img = $('#carouselImg');
  const counter = $('#carouselCounter');
  if (!img || !counter || !src) return;
  img.style.opacity = '0';
  img.onload = () => { img.style.opacity = '1'; };
  img.src = src;
  counter.textContent = `${carouselCurrentIndex + 1}/${carouselImageSources.length}`;
}

function scheduleCarousel(){
  clearTimeout(carouselTimeoutId);
  if (carouselPaused) return;
  carouselTimeoutId = setTimeout(() => {
    const img = $('#carouselImg');
    if (img) img.style.opacity = '0';
    setTimeout(() => {
      if (!carouselImageSources.length) return;
      setCarouselImage(carouselImageSources[carouselCurrentIndex]);
      carouselCurrentIndex = (carouselCurrentIndex + 1) % carouselImageSources.length;
      scheduleCarousel();
    }, carouselFadeDuration);
  }, carouselDisplayDuration - carouselFadeDuration);
}

function startCarousel(){
  if (!carouselPaused && carouselTimeoutId) return;
  carouselPaused = false;
  updateCarouselToggle();
  setCarouselImage(carouselImageSources[carouselCurrentIndex]);
  carouselCurrentIndex = (carouselCurrentIndex + 1) % carouselImageSources.length;
  scheduleCarousel();
}

function pauseCarousel(){
  clearTimeout(carouselTimeoutId);
  carouselTimeoutId = null;
  carouselPaused = true;
  updateCarouselToggle();
}

function updateCarouselToggle(){
  const btn = $('#carouselToggle');
  if (!btn) return;
  btn.textContent = carouselPaused ? '▶' : '❚❚';
  btn.setAttribute('aria-label', carouselPaused ? 'Play' : 'Pause');
}

function toggleCarousel(){
  if (carouselPaused) {
    startCarousel();
  } else {
    pauseCarousel();
  }
}

function showCarouselPage(index){
  carouselCurrentIndex = (index + carouselImageSources.length) % carouselImageSources.length;
  setCarouselImage(carouselImageSources[carouselCurrentIndex]);
  carouselCurrentIndex = (carouselCurrentIndex + 1) % carouselImageSources.length;
  pauseCarousel();
}

let carouselDeleteSelectedIndex = 0;

function getDisplayedCarouselIndex(){
  return (carouselCurrentIndex - 1 + carouselImageSources.length) % carouselImageSources.length;
}

function addCarouselImage(source){
  carouselImageSources.push(source);
  if (carouselPaused) return;
  if (!$('#carouselImg').src) {
    setCarouselImage(source);
    carouselCurrentIndex = carouselImageSources.length % carouselImageSources.length;
    scheduleCarousel();
  }
}

function renderCarouselDeleteDialog(){
  const list = $('#carouselDeleteList');
  if (!list) return;
  list.innerHTML = carouselImageSources.map((src, index) => {
    const selected = index === carouselDeleteSelectedIndex ? ' selected' : '';
    return `<button type="button" class="carousel-delete-thumb${selected}" data-index="${index}"><img src="${src}" alt="Image ${index + 1}"><span>${index + 1}</span></button>`;
  }).join('');
  list.querySelectorAll('.carousel-delete-thumb').forEach(btn => {
    btn.onclick = () => {
      carouselDeleteSelectedIndex = Number(btn.dataset.index);
      renderCarouselDeleteDialog();
    };
  });
}

function openCarouselDeleteDialog(){
  const dialog = $('#carouselDeleteDialog');
  if (!dialog) return;
  carouselDeleteSelectedIndex = getDisplayedCarouselIndex();
  renderCarouselDeleteDialog();
  dialog.showModal();
}

async function confirmCarouselDelete(){
  const dialog = $('#carouselDeleteDialog');
  if (!dialog) return;
  if (carouselImageSources.length <= 1) {
    notify('ต้องมีรูปอย่างน้อย 1 รูปไว้ใน carousel', 'warning');
    return;
  }
  const removeIndex = carouselDeleteSelectedIndex;
  const url = carouselImageSources[removeIndex];
  const filename = getCarouselFilename(url);
  if (url.startsWith('/uploads/')) {
    const deleteResult = await deleteCarouselImage(filename);
    if (!deleteResult.success) {
      notify(deleteResult.error || 'ไม่สามารถลบรูปได้', 'error');
      return;
    }
  }
  carouselImageSources.splice(removeIndex, 1);
  if (carouselCurrentIndex > removeIndex) {
    carouselCurrentIndex = (carouselCurrentIndex - 1 + carouselImageSources.length) % carouselImageSources.length;
  }
  const currentIndex = getDisplayedCarouselIndex();
  setCarouselImage(carouselImageSources[currentIndex]);
  carouselDeleteSelectedIndex = currentIndex;
  if (!carouselPaused) {
    scheduleCarousel();
  }
  notify('ลบรูปจาก carousel เรียบร้อย', 'success');
  dialog.close();
}

function deleteDisplayedCarouselImage(){
  if (carouselImageSources.length <= 1) {
    alert('ต้องมีรูปอย่างน้อย 1 รูปไว้ใน carousel');
    return;
  }
  const removeIndex = getDisplayedCarouselIndex();
  carouselImageSources.splice(removeIndex, 1);
  if (carouselCurrentIndex > removeIndex) {
    carouselCurrentIndex = (carouselCurrentIndex - 1 + carouselImageSources.length) % carouselImageSources.length;
  }
  setCarouselImage(carouselImageSources[removeIndex % carouselImageSources.length]);
  if (!carouselPaused) {
    scheduleCarousel();
  }
}

function setupCarouselControls(){
  const prev = $('#carouselPrev');
  const next = $('#carouselNext');
  const toggle = $('#carouselToggle');
  const addBtn = $('#carouselAddBtn');
  const deleteBtn = $('#carouselDeleteBtn');
  const fileInput = $('#carouselFileInput');

  if (prev) prev.onclick = () => {
    pauseCarousel();
    carouselCurrentIndex = (carouselCurrentIndex - 2 + carouselImageSources.length) % carouselImageSources.length;
    showCarouselPage(carouselCurrentIndex);
  };
  if (next) next.onclick = () => {
    pauseCarousel();
    showCarouselPage(carouselCurrentIndex);
  };
  if (toggle) toggle.onclick = toggleCarousel;

  if (addBtn) addBtn.onclick = () => {
    if (fileInput) fileInput.click();
  };

  if (fileInput) {
    fileInput.onchange = async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const result = await saveCarouselImage(file);
      if (!result.success) {
        notify(result.error || 'ไม่สามารถอัปโหลดรูปได้', 'error');
        fileInput.value = '';
        return;
      }
      addCarouselImage(result.data.url);
      notify('อัปโหลดรูปเรียบร้อยแล้ว', 'success');
      fileInput.value = '';
    };
  }

  if (deleteBtn) deleteBtn.onclick = () => {
    openCarouselDeleteDialog();
  };

  const confirmDelete = $('#carouselConfirmDelete');
  if (confirmDelete) confirmDelete.onclick = confirmCarouselDelete;
}

// Close any open dialog when a modal's cancel button is clicked
document.addEventListener('click', e => {
  const btn = e.target.closest('button[value="cancel"]');
  if (!btn) return;
  e.preventDefault();
  const dlg = btn.closest('dialog.modal') || btn.closest('dialog');
  if (dlg && typeof dlg.close === 'function') dlg.close();
});

window.addEventListener('resize',renderDashboard);
initTrainingUpload();
setupCarouselControls();
initCarousel();
Promise.all([loadApprenticesFromServer(), loadPortalDataFromServer()]).finally(() => renderAll());
