import {DoctorProfile} from "@/components/DoctorProfile"; export default async function Page({params}:{params:Promise<{id:string}>}){return <DoctorProfile id={(await params).id}/>}
