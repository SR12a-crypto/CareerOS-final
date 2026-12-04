import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { CareerProfile, CareerReport } from "@shared/career";
import {
  parseSavedReview,
  profileFingerprint,
  type SavedReview,
} from "./career-storage";

const PROFILE_KEY = "career-os-profile-v1";
const REPORT_KEY = "career-os-report-v1";
const blankProfile: CareerProfile = {
  name: "",
  stage: "Undergraduate student",
  location: "",
  goal: "",
  answers: Array(10).fill(""),
};
function loadProfile(): CareerProfile {
  try {
    const data = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    if (
      data &&
      typeof data.goal === "string" &&
      typeof data.location === "string" &&
      typeof data.stage === "string" &&
      typeof data.name === "string" &&
      Array.isArray(data.answers) &&
      data.answers.length === 10 &&
      data.answers.every((a: unknown) => typeof a === "string")
    )
      return data;
  } catch {
    /* Fresh start when storage is unavailable or invalid. */
  }
  return { ...blankProfile, answers: [...blankProfile.answers] };
}
function loadReview(): SavedReview | null {
  try {
    return parseSavedReview(localStorage.getItem(REPORT_KEY));
  } catch {
    return null;
  }
}
interface CareerContextValue {
  profile: CareerProfile;
  setProfile: Dispatch<SetStateAction<CareerProfile>>;
  report: CareerReport | null;
  setReport: (report: CareerReport | null) => void;
  reviewIsStale: boolean;
  storageAvailable: boolean;
  clearData: () => void;
}
const CareerContext = createContext<CareerContextValue | null>(null);
export function CareerProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<CareerProfile>(loadProfile);
  const [savedReview, setSavedReview] = useState<SavedReview | null>(
    loadReview
  );
  const [storageAvailable, setStorageAvailable] = useState(true);
  const report = savedReview?.report || null;
  const setReport = (value: CareerReport | null) =>
    setSavedReview(
      value ? { report: value, fingerprint: profileFingerprint(profile) } : null
    );
  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [profile]);
  useEffect(() => {
    try {
      if (savedReview)
        localStorage.setItem(REPORT_KEY, JSON.stringify(savedReview));
      else localStorage.removeItem(REPORT_KEY);
    } catch {
      setStorageAvailable(false);
    }
  }, [savedReview]);
  const clearData = () => {
    setProfile({ ...blankProfile, answers: [...blankProfile.answers] });
    setSavedReview(null);
    try {
      localStorage.removeItem(PROFILE_KEY);
      localStorage.removeItem(REPORT_KEY);
    } catch {
      /* Session state already cleared. */
    }
  };
  return (
    <CareerContext.Provider
      value={{
        profile,
        setProfile,
        report,
        setReport,
        reviewIsStale: Boolean(
          savedReview && savedReview.fingerprint !== profileFingerprint(profile)
        ),
        storageAvailable,
        clearData,
      }}
    >
      {children}
    </CareerContext.Provider>
  );
}
export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) throw new Error("CareerProvider is required");
  return ctx;
}
