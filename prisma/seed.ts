import { PrismaClient, Role, AppointmentStatus, PrescriptionStatus, OrderStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();

async function main() {
  await db.notification.deleteMany(); await db.pharmacyOrder.deleteMany(); await db.prescriptionItem.deleteMany();
  await db.prescription.deleteMany(); await db.appointment.deleteMany(); await db.inventory.deleteMany();
  await db.medicalRecord.deleteMany(); await db.patient.deleteMany(); await db.doctor.deleteMany(); await db.pharmacy.deleteMany(); await db.user.deleteMany();
  const passwordHash = await bcrypt.hash("demo1234", 10);
  const patientUser = await db.user.create({data:{email:"sarah@demo.com",passwordHash,role:Role.PATIENT,fullName:"Sarah Jenkins",phone:"+1 415 555 0138",patient:{create:{dateOfBirth:new Date("1992-04-18"),gender:"Female",bloodType:"O+",allergies:JSON.stringify(["Penicillin","Shellfish"]),chronicConditions:JSON.stringify(["Mild asthma"]),insuranceProvider:"Aetna Health Plus"}}},include:{patient:true}});
  const doctorSpecs = [
    ["Dr. Elena Rodriguez","dr.rodriguez@demo.com","Cardiology","St. Joseph Medical Center",14,"Board-certified cardiologist focused on preventive heart care and helping patients build confident, sustainable habits."],
    ["Dr. Marcus Chen","marcus@demo.com","Dermatology","Pacific Skin Institute",11,"Specialist in clinical and cosmetic dermatology with a patient-first approach."],
    ["Dr. Aisha Patel","aisha@demo.com","Neurology","Mercy Neuroscience Center",9,"Neurologist specializing in migraine care and movement disorders."],
    ["Dr. Noah Williams","noah@demo.com","Pediatrics","Children’s Wellness Hospital",16,"Warm, family-centered pediatric care from infancy through adolescence."],
    ["Dr. Sofia Laurent","sofia@demo.com","Orthopedics","City Sports Medicine",12,"Orthopedic surgeon specializing in joint preservation and sports recovery."]
  ];
  const doctors=[];
  for (let i=0;i<doctorSpecs.length;i++){ const d=doctorSpecs[i]; doctors.push(await db.user.create({data:{email:d[1],passwordHash,role:Role.DOCTOR,fullName:d[0],doctor:{create:{licenseNumber:`MED-${49281+i}`,specialty:d[2],hospital:d[3],yearsExperience:[14,11,9,16,12][i],summary:d[4+1],rating:[4.9,4.8,4.9,4.7,4.8][i],reviewCount:[128,96,84,143,77][i],fee:[180,145,165,130,175][i]}}},include:{doctor:true}})); }
  const pharmacyUser=await db.user.create({data:{email:"cvs.west@demo.com",passwordHash,role:Role.PHARMACY,fullName:"Maya Thompson",pharmacy:{create:{licenseNumber:"PHA-CA-22918",name:"Sanctuary West Pharmacy",address:"1180 Market Street",city:"San Francisco"}}},include:{pharmacy:true}});
  const patient=patientUser.patient!, doctor=doctors[0].doctor!, pharmacy=pharmacyUser.pharmacy!;
  const now=new Date(); const at=(h:number,d=0)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+d,h,30);
  for(const [h,status,type] of [[9,AppointmentStatus.COMPLETED,"In-person"],[11,AppointmentStatus.IN_PROGRESS,"Video"],[14,AppointmentStatus.CONFIRMED,"In-person"],[16,AppointmentStatus.PENDING,"Phone"]] as const) await db.appointment.create({data:{patientId:patient.id,doctorId:doctor.id,scheduledAt:at(h),status,type,notes:"Routine follow-up and medication review."}});
  const rx=await db.prescription.create({data:{patientId:patient.id,doctorId:doctor.id,pharmacyId:pharmacy.id,status:PrescriptionStatus.READY_FOR_PICKUP,diagnosis:"Hypertension management",notes:"Monitor blood pressure twice weekly.",items:{create:[{medicationName:"Lisinopril",dosage:"10 mg",form:"Oral tablet",frequency:"Once daily",duration:"30 days",refills:2,instructions:"Take at the same time each day.",foodInteractions:"No major food interactions. Stay consistently hydrated.",missedDoseInstructions:"Take it when remembered unless the next dose is close; never double a dose."},{medicationName:"Atorvastatin",dosage:"20 mg",form:"Oral tablet",frequency:"Once nightly",duration:"30 days",refills:2,instructions:"Take in the evening.",foodInteractions:"Avoid large amounts of grapefruit.",missedDoseInstructions:"Skip if it is nearly time for the next dose."}]}},include:{items:true}});
  await db.pharmacyOrder.create({data:{prescriptionId:rx.id,pharmacyId:pharmacy.id,status:OrderStatus.READY,binNumber:"A-14"}});
  const meds=["Lisinopril","Atorvastatin","Metformin","Amoxicillin","Ibuprofen","Albuterol","Amlodipine","Omeprazole","Gabapentin","Losartan","Sertraline","Azithromycin","Hydrochlorothiazide","Montelukast","Levothyroxine"];
  for(let i=0;i<meds.length;i++) await db.inventory.create({data:{pharmacyId:pharmacy.id,medicationName:meds[i],stock:i===2?6:i===8?4:38+i*7,unit:"tablets",batchNumber:`B24-${110+i}`,expiresAt:new Date(2027,(i%10)+1,15),reorderLevel:10}});
  await db.medicalRecord.createMany({data:[{patientId:patient.id,type:"lab_result",title:"Annual blood panel",date:new Date("2026-05-12"),notes:"All values within expected ranges."},{patientId:patient.id,type:"visit_summary",title:"Cardiology follow-up",date:new Date("2026-04-03"),notes:"Continue current treatment plan."}]});
  const notices=["Prescription ready|Your Lisinopril prescription is ready for pickup at Sanctuary West Pharmacy.","Appointment confirmed|Your visit with Dr. Elena Rodriguez is confirmed for today at 2:30 PM.","Medication reminder|It’s time for your morning Lisinopril dose.","New care note|Dr. Rodriguez added a note to your care plan.","Lab results available|Your annual blood panel is ready to view.","Refill available|You have 2 refills remaining on Atorvastatin.","Profile protected|A secure sign-in was recorded on your account.","Wellness check-in|Remember to log your blood pressure this week."];
  for(let i=0;i<notices.length;i++){const [title,message]=notices[i].split("|"); await db.notification.create({data:{userId:patientUser.id,type:["prescription","appointment","medication_reminder","lab_result"][i%4],title,message,isRead:i>2,createdAt:new Date(Date.now()-i*4*3600000)}});}
  console.log("Seeded Sanctuary demo accounts; sample prescription:",rx.id);
}
main().finally(()=>db.$disconnect());
