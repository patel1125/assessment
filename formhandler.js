import { getItem, setItem, uid } from './utils.js';

class CustomerFormHandler {
  constructor(formId){
    this.form = document.getElementById(formId);
    this.messageContainer = document.getElementById('message-container');
    this.clearBtn = document.getElementById('clearBtn');

    // event delegation: listen at form level
    this.form.addEventListener('input', (e)=> this._onInput(e));
    this.form.addEventListener('blur', (e)=> this._onBlur(e), true);
    this.form.addEventListener('submit', (e)=> this._onSubmit(e));
    this.clearBtn.addEventListener('click', ()=> this.clearForm());
  }

  _onInput(e){
    const target = e.target;
    // real-time validation
    if(target && target.name){
      this.validateField(target);
    }
  }

  _onBlur(e){
    const target = e.target;
    if(target && target.name){
      this.validateField(target);
    }
  }

  _onSubmit(e){
    e.preventDefault();
    const valid = this.validateForm();
    if(!valid) return;

    const formData = new FormData(this.form);
    const dataObj = Object.fromEntries(formData.entries());
    dataObj.id = uid();
    dataObj.submittedAt = new Date().toISOString();

    const arr = getItem();
    arr.push(dataObj);
    setItem(arr);

    this.showMessage('Registration saved successfully!', 'success');
    this.clearForm();
  }

  validateField(field){
    const name = field.name;
    const value = (field.value || '').trim();
    let message = '';
    let valid = true;

    if(!value){ valid = false; message = 'This field is required.' }

    if(valid){
      switch(name){
        case 'fullName':
          if(value.length < 3){ valid=false; message='Name must be at least 3 characters.' }
          break;
        case 'phone':
          if(!/^\d{10}$/.test(value)){ valid=false; message='Phone must be exactly 10 digits.' }
          break;
        case 'email':
          if(!/^\S+@\S+\.\S+$/.test(value)){ valid=false; message='Invalid email format.' }
          break;
        case 'aadhar':
          if(!/^\d{12}$/.test(value)){ valid=false; message='Aadhar must be exactly 12 digits.' }
          break;
        case 'checkIn':
        case 'checkOut':
          {
            const dt = new Date(value + 'T00:00:00');
            const today = new Date();
            // zero time (midnight)
            today.setHours(0,0,0,0);
            if(isNaN(dt.getTime())){ valid=false; message='Invalid date.' }
            else if(dt < today){ valid=false; message='Date must be today or future.' }
            else if(name === 'checkOut'){
              const checkInVal = this.form.elements['checkIn'].value;
              if(checkInVal){
                const ci = new Date(checkInVal + 'T00:00:00');
                if(dt <= ci){ valid=false; message='Check-out must be after Check-in.' }
              }
            }
          }
          break;
        case 'adults':
          if(!/^[1-9]\d*$/.test(value)){ valid=false; message='Must be a positive integer.' }
          break;
        case 'purpose':
          if(value.length < 1){ valid=false; message='Purpose is required.' }
          break;
      }
    }

    const fb = field.parentElement.querySelector('.invalid-feedback');
    if(!valid){
      field.classList.add('is-invalid');
      field.classList.remove('is-valid');
      if(fb) fb.textContent = message;
    } else {
      field.classList.remove('is-invalid');
      field.classList.add('is-valid');
      if(fb) fb.textContent = '';
    }

    return valid;
  }

  validateForm(){
    const elements = Array.from(this.form.elements).filter(el => el.name);
    let allValid = true;
    elements.forEach(el => {
      const ok = this.validateField(el);
      if(!ok) allValid = false;
    });
    if(!allValid){
      this.showMessage('Please fix the highlighted errors and try again.', 'danger');
    }
    return allValid;
  }

  clearForm(){
    this.form.reset();
    Array.from(this.form.elements).forEach(el => {
      if(el.classList){ el.classList.remove('is-valid','is-invalid'); }
    });
    this.showMessage('Form cleared.', 'info');
  }

  showMessage(message, type='info', timeout=3500){
    this.messageContainer.innerHTML =    
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
     <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>     </div>;
    if(timeout){
      setTimeout(()=>{ this.messageContainer.innerHTML = '' }, timeout);
    }
  }
}

// initialize when DOM ready
window.addEventListener('DOMContentLoaded', ()=>{
  new CustomerFormHandler('guest-form');
});

export default CustomerFormHandler;