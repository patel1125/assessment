import { getItem, setItem } from './utils.js';

class SubmissionViewer{
  constructor(){
    this.tableContainer = document.getElementById('tableContainer');
    this.searchInput = document.getElementById('searchInput');
    this.exportBtn = document.getElementById('exportBtn');
    this.importBtn = document.getElementById('importBtn');
    this.importFile = document.getElementById('importFile');

    this.render();

    this.searchInput.addEventListener('input', ()=> this.render());
    this.tableContainer.addEventListener('click', (e)=> this._onTableClick(e));
    this.exportBtn.addEventListener('click', ()=> this.exportJSON());
    this.importBtn.addEventListener('click', ()=> this.importFile.click());
    this.importFile.addEventListener('change', (e)=> this.importJSON(e));
  }

  _onTableClick(e){
    const btn = e.target.closest('[data-action]');
    if(!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if(action === 'delete') this.deleteRecord(id);
  }

  getFiltered(){
    const q = (this.searchInput.value || '').trim().toLowerCase();
    const arr = getItem();
    if(!q) return arr;

    return arr.filter(r=>{
      const name = (r.fullName||'').toLowerCase();
      const date = (r.submittedAt||'').slice(0,10);
      return name.includes(q) || date.includes(q);
    });
  }

  render(){
    const data = this.getFiltered();
    if(!data.length){
      this.tableContainer.innerHTML = `<div class="alert alert-warning">No data found.</div>`;
      return;
    }

    const rows = data.map(d=>`<tr>
      <td>${d.fullName}</td>
      <td>${d.phone}</td>
      <td>${d.email}</td>
      <td>${d.aadhar}</td>
      <td>${d.checkIn} → ${d.checkOut}</td>
      <td>${d.adults}</td>
      <td class="small-muted">${d.purpose}</td>
      <td>${d.submittedAt.slice(0,10)}</td>
      <td><button class="btn btn-sm btn-danger" data-action="delete" data-id="${d.id}">Delete</button></td>
    </tr>`).join('');

    this.tableContainer.innerHTML = 
      `<div class="table-wrap">
        <table class="table table-bordered table-hover">
          <thead class="table-light"><tr><th>Name</th><th>Phone</th><th>Email</th><th>Aadhar</th><th>Stay</th><th>Adults</th><th>Purpose</th><th>Submitted</th><th>Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  deleteRecord(id){
    if(!confirm('Delete this record?')) return;
    const arr = getItem().filter(i=> i.id !== id);
    setItem(arr);
    this.render();
  }

  exportJSON(){
    const data = getItem();
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `submissions_${new Date().toISOString().slice(0,10)}.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }

  importJSON(e){
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ()=>{
      try{
        const parsed = JSON.parse(reader.result);
        if(Array.isArray(parsed)){
          // merge dedup by id
          const existing = getItem();
          const merged = [...existing];
          parsed.forEach(item=>{
            if(!item.id) item.id = Date.now().toString(36) + Math.random().toString(36).slice(2,8);
            const found = merged.find(m=>m.id === item.id);
            if(!found) merged.push(item);
          });
          setItem(merged);
          this.render();
          alert('Import successful');
        }else alert('Invalid JSON format (expected array).');
      }catch(err){
        alert('Failed to import: ' + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }
}

window.addEventListener('DOMContentLoaded', ()=> new SubmissionViewer());

export default SubmissionViewer;