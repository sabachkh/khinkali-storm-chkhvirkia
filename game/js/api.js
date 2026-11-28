// Relative URLs route via nginx, never directly to a host-published API port.
async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(`/api/${path}`, { ...options, cache:'no-store', signal:controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally { clearTimeout(timer); }
}
export const api = {
  async health() { const result=await request('health'); return result.status === 'ok'; },
  async scores() { const result=await request('scores'); if(!Array.isArray(result))throw new Error('Invalid scores response');return result; },
  submit(name,score) { return request('scores',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,score})}); },
};
