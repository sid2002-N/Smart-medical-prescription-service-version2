import { Prescription } from "@/components/Prescription";

// Route for /prescriptions/me — loads the patient's first active prescription
export default function Page() {
  return <Prescription id="me" />;
}
