"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {Brand,Role} from "./Core";
import {Icon} from "./Icon";
const choices=[
 {r:"PATIENT" as Role,i:"person",n:"Patient",d:"Manage my health journey"},
 {r:"DOCTOR" as Role,i:"medical_services",n:"Doctor",d:"Clinical care and records"},
 {r:"PHARMACY" as Role,i:"medication",n:"Pharmacy",d:"Order fulfillment hub"}
];
export function Login(){
 const router=useRouter(),[role,setRole]=useState<Role>("DOCTOR"),[email,setEmail]=useState("dr.rodriguez@demo.com"),[password,setPassword]=useState("demo1234"),[error,setError]=useState("");
 const presets={PATIENT:"sarah@demo.com",DOCTOR:"dr.rodriguez@demo.com",PHARMACY:"cvs.west@demo.com"};
 const choose=(r:Role)=>{setRole(r);setEmail(presets[r])};
 async function submit(e:React.FormEvent){e.preventDefault();const res=await fetch("/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email,password,role})});if(!res.ok){setError((await res.json()).error);return}router.push(role==="PATIENT"?"/dashboard":role==="DOCTOR"?"/doctor/appointments":"/pharmacy/operations")}
 return <main className="login"><LoginIntro/><section className="login-panel"><h2 className="section-title">Choose your role</h2><div className="role-grid">{choices.map(x=><button key={x.r} onClick={()=>choose(x.r)} className={`role-card ${role===x.r?"active":""}`}><Icon name={x.i}/><strong>{x.n}</strong><span className="muted">{x.d}</span></button>)}</div><form className="card form-stack" onSubmit={submit}><label className="field">Email address<input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label className="field">Password<input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label>{error&&<div className="pill red">{error}</div>}<button className="btn btn-primary">Sign in to Sanctuary <Icon name="arrow_forward"/></button><div className="demo-row">{choices.map(x=><button className="demo-btn" type="button" key={x.r} onClick={()=>choose(x.r)}>Use {x.n} demo</button>)}</div><p className="muted">New here? <a href="/register">Create an account</a></p></form></section></main>;
}
function LoginIntro(){return <section className="login-copy"><Brand/><h1>Your digital <em>sanctuary</em> for care.</h1><p className="subtitle">Experience healthcare with editorial precision and clinical serenity. Access your records, prescriptions, and care team in one secure space.</p><div className="login-art"><div className="update"><span className="eyebrow">New update</span><strong>Integrated pharmacy pickup tracking is now available.</strong></div></div></section>}
