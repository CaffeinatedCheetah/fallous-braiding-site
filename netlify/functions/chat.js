// The legacy public chat had outdated facts and did not submit bookings.
// Leave a clear, no-PII failure response for old clients until the approved intake API exists.
exports.handler=async()=>({statusCode:410,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify({error:'Please use the quote form or call (248) 336-1670. This earlier chat is no longer available.'})});
