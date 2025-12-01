import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase.js";

export const registerWithEmail = (email, password) =>
  createUserWithEmailAndPassword(auth, email, password);
