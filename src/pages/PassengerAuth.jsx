import React from "react";
import { Users } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";
import PassengerSignUpForm from "../components/auth/PassengerSignUpForm";

export default function PassengerAuth() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <AuthTabs
        role="user"
        roleLabel="Passenger"
        roleIcon={Users}
        signUpForm={PassengerSignUpForm}
      />
    </div>
  );
}