// scripts.js — handles tickets (localStorage) and a short quiz
document.addEventListener('DOMContentLoaded', ()=>{
    // Tickets
    const TICKETS_KEY = 'mh_tickets_v1';
    const ticketForm = document.getElementById('ticket-form');
    const ticketsList = document.getElementById('tickets-list');
    const exportBtn = document.getElementById('export-tickets');
    const clearBtn = document.getElementById('clear-tickets');
    const ticketClearBtn = document.getElementById('ticket-clear');
    const API_PING = '/api/ping';
    let useApi = false;

    async function apiAvailable(){
        try{
            const resp = await fetch(API_PING, {cache:'no-store'});
            return resp.ok;
        }catch(e){
            return false;
        }
    }

    function loadLocalTickets(){
        try{
            const raw = localStorage.getItem(TICKETS_KEY);
            return raw? JSON.parse(raw): [];
        }catch(e){
            console.error('Failed to load tickets', e);
            return [];
        }
    }
    function saveLocalTickets(arr){
        localStorage.setItem(TICKETS_KEY, JSON.stringify(arr));
    }

    function renderTickets(items){
        ticketsList.innerHTML = '';
        if(!items || items.length === 0){
            ticketsList.innerHTML = '<li>No tickets yet.</li>';
            return;
        }
        items.forEach(t=>{
            const li = document.createElement('li');
            const h = document.createElement('div');
            h.innerHTML = `<strong>${escapeHtml(t.subject)}</strong> <span class="meta">[${escapeHtml(t.priority)}] — ${new Date(Number(t.created)).toLocaleString()}</span>`;
            const body = document.createElement('p'); body.textContent = t.message;
            const meta = document.createElement('div'); meta.className = 'meta';
            meta.textContent = `From: ${t.name||'Anonymous'}`;
            const del = document.createElement('button'); del.textContent = 'Delete'; del.style.marginLeft='8px'; del.addEventListener('click', ()=>{ deleteTicket(t.id); });
            li.appendChild(h); li.appendChild(meta); li.appendChild(body); li.appendChild(del);
            ticketsList.appendChild(li);
        });
    }
    function addTicketLocal(ticket){
        const items = loadLocalTickets();
        items.push(ticket);
        saveLocalTickets(items);
        renderTickets(items.slice().reverse());
    }
    function deleteTicketLocal(id){
        const items = loadLocalTickets().filter(t=>t.id !== id);
        saveLocalTickets(items);
        renderTickets(items.slice().reverse());
    }

    async function fetchTicketsApi(){
        try{
            const resp = await fetch('/api/tickets');
            if(!resp.ok) throw new Error('API error');
            const rows = await resp.json();
            return rows;
        }catch(e){
            console.error('Failed to fetch API tickets', e);
            return null;
        }
    }
    async function postTicketApi(ticket){
        try{
            const resp = await fetch('/api/tickets', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(ticket)});
            return resp.ok;
        }catch(e){
            console.error('POST ticket failed', e);
            return false;
        }
    }
    async function deleteTicketApi(id){
        try{
            const resp = await fetch('/api/tickets/'+encodeURIComponent(id), {method:'DELETE'});
            return resp.ok;
        }catch(e){
            console.error('DELETE ticket failed', e);
            return false;
        }
    }

    ticketForm.addEventListener('submit', async e=>{
        e.preventDefault();
        const fd = new FormData(ticketForm);
        const ticket = {
            id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8),
            name: fd.get('name')?.trim() || '',
            subject: fd.get('subject')?.trim() || 'No subject',
            priority: fd.get('priority') || 'medium',
            message: fd.get('message')?.trim() || '',
            created: Date.now()
        };
        if(useApi){
            const ok = await postTicketApi(ticket);
            if(ok){
                const rows = await fetchTicketsApi();
                renderTickets(rows);
                ticketForm.reset();
                return alert('Ticket saved to server.');
            }
            // on failure, fall back to local
            addTicketLocal(ticket);
            ticketForm.reset();
            return alert('Server unavailable, ticket saved locally.');
        }else{
            addTicketLocal(ticket);
            ticketForm.reset();
            alert('Ticket saved locally. Use Export to download a copy.');
        }
    });
    ticketClearBtn.addEventListener('click', ()=>{ ticketForm.reset(); });

    exportBtn.addEventListener('click', async ()=>{
        let items = [];
        if(useApi){
            const rows = await fetchTicketsApi();
            items = rows || loadLocalTickets();
        }else{
            items = loadLocalTickets();
        }
        const blob = new Blob([JSON.stringify(items, null, 2)], {type:'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'tickets.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
    clearBtn.addEventListener('click', async ()=>{
        if(!confirm('Delete all locally stored tickets? This cannot be undone.')) return;
        saveLocalTickets([]);
        if(useApi){
            // no bulk delete endpoint — user can delete individually via UI if needed
        }
        renderTickets([]);
    });

    function escapeHtml(s){
        return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
    }

    (async ()=>{
        useApi = await apiAvailable();
        if(useApi){
            const rows = await fetchTicketsApi();
            renderTickets(rows || []);
        }else{
            const local = loadLocalTickets();
            renderTickets(local.slice().reverse());
        }
    })();

    // Quiz logic
    const quizForm = document.getElementById('quiz-form');
    const quizResult = document.getElementById('quiz-result');
    const quizReset = document.getElementById('quiz-reset');

    function interpretScore(score){
        // Five questions, each 0-3 => max 15
        if(score <= 4) return {level:'Minimal', advice:'Continue routine self-care. If you have concerns, consider speaking with a professional.'};
        if(score <= 9) return {level:'Mild', advice:'Monitor symptoms and consider reaching out to a friend or a professional for support.'};
        if(score <= 14) return {level:'Moderate', advice:'Consider contacting a health professional or a local support service for assessment.'};
        return {level:'Severe', advice:'Consider seeking professional help as soon as possible or contacting emergency/crisis services if at risk.'};
    }

    quizForm.addEventListener('submit', e=>{
        e.preventDefault();
        const fd = new FormData(quizForm);
        let total = 0;
        for(let i=1;i<=5;i++){ total += parseInt(fd.get('q'+i)||0,10); }
        const out = interpretScore(total);
        quizResult.innerHTML = `<strong>Score: ${total}</strong> — ${out.level}<p>${out.advice}</p><p>Resources: <a href="#resources">See resources below</a></p>`;
    });
    quizReset.addEventListener('click', ()=>{ quizForm.reset(); quizResult.textContent = ''; });
});
