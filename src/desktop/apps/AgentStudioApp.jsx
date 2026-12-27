import { useAuth } from "../AuthProvider";
import AdminStudio from "./studio/AdminStudio";
import SampleStudio from "./studio/SampleStudio";

// Visitors get a demo on sample data; Duy gets the real questions after signing in.
export default function AgentStudioApp() {
  const { signedIn } = useAuth();
  return signedIn ? <AdminStudio /> : <SampleStudio />;
}
