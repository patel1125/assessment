export const STORAGE_KEY = 'hotel_submissions_v1';

export function getItem() {
  const raw = localStorage.getItem(STORAGE_KEY);
  try{
    return raw ? JSON.parse(raw) : [];
  }catch(e){
    console.error('Failed parsing storage', e);
    return [];
  }
}

export function setItem(arr){
  try{
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }catch(e){
    console.error('Failed to write to storage', e);
  }
}

export function uid(){
  return Date.now().toString(36) + Math.random().toString(36).slice(2,8);
}