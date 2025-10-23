import React from "react";
import { Users } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";
import PassengerSignUpForm from "../components/auth/PassengerSignUpForm";

export default function PassengerAuth() {
  return (
    <AuthTabs
      role="user"
      roleLabel="Passenger"
      roleIcon={Users}
      signUpForm={PassengerSignUpForm}
    />
  );
}