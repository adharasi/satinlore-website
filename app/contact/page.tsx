"use client";
import { useState, type FormEvent } from "react";
import PageFrame from "@/lib/PageFrame";
export default function Contact() {
  const [state,setState] = useState("idle");
  const [error,setError] = useState("");
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); const f = new FormData(e.currentTarget); setState("saving"); setError("");
    try {
      const res = await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:f.get("email"),category:f.get("category"),message:f.get("message"),company:f.get("company"),consent:f.get("consent")==="on"})});
      const data = await res.json() as {error?: string}; if(!res.ok) throw new Error(data.error || "Please try again."); setState("done");
    } catch(e) {setError(e instanceof Error?e.message:"Please try again.");setState("idle");}
  }
  return <PageFrame title="Contact SatinLore">
    <p>For help with your account, a payment or your data, use this form or email <a href="mailto:team@satinlore.com">team@satinlore.com</a>. For a payment question, include your receipt or order reference if you have one. Please leave out card details, passwords, sign-in codes and story text.</p>
    <p><a href="/refunds">How to cancel or ask for a refund</a></p>
    {state==="done"?<div role="status" className="notice">The SatinLore team has received your note.</div>:<form onSubmit={submit} style={{display:"grid",gap:18,marginTop:28}}>
      <label className="field">Email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
      <label className="field">About<select name="category" defaultValue="question"><option value="question">Account, billing or other help</option><option value="partner">Work with us</option><option value="privacy">Help with my data</option><option value="delete">Leave the list</option></select></label>
      <label className="field">Your message<textarea name="message" rows={5} required minLength={5} maxLength={1000} /></label>
      <div style={{position:"absolute",left:-10000}} aria-hidden="true"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <label style={{display:"flex",gap:12,alignItems:"flex-start"}}><input name="consent" type="checkbox" required style={{marginTop:7}} /><span>I agree that SatinLore may keep this note and my email so it can reply. <a href="/privacy">Privacy notice</a>.</span></label>
      {error&&<p role="alert" className="form-error">{error}</p>}
      <button className="button" type="submit" disabled={state==="saving"}>{state==="saving"?"Saving…":"Send note ↗"}</button>
    </form>}
    <section id="company-information" aria-labelledby="company-heading">
      <h2 id="company-heading">Company information</h2>
      <p>SatinLore is operated by MEDICID LIMITED. You can find the registered office and company details on <a href="https://find-and-update.company-information.service.gov.uk/company/15949895">Companies House</a>.</p>
    </section>
  </PageFrame>;
}
