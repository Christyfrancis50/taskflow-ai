"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { motion } from "motion/react";
import toast from "react-hot-toast";
import {
  Bell,
  Check,
  KeyRound,
  LogOut,
  Monitor,
  Moon,
  Save,
  ShieldAlert,
  Sun,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { supabase } from "@/lib/supabase";

type ThemePreference = "dark" | "light" | "system";

type NotificationPreferences = {
  emailNotifications: boolean;
  taskReminders: boolean;
  weeklyReport: boolean;
};

export default function SettingsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] =
    useState(false);
  const [updatingPassword, setUpdatingPassword] =
    useState(false);

  const [userId, setUserId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [newPassword, setNewPassword] =
    useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [theme, setTheme] =
    useState<ThemePreference>("dark");

  const [notifications, setNotifications] =
    useState<NotificationPreferences>({
      emailNotifications: true,
      taskReminders: true,
      weeklyReport: false,
    });

  const loadSettings = useCallback(async () => {
    setLoading(true);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      toast.error("Please log in again.");
      router.push("/login");
      return;
    }

    setUserId(user.id);
    setEmail(user.email ?? "");

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("full_name, email")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
      toast.error(profileError.message);
    }

    if (profile) {
      setFullName(profile.full_name ?? "");
      setEmail(profile.email ?? user.email ?? "");
    } else {
      const nameFromMetadata =
        typeof user.user_metadata?.full_name ===
        "string"
          ? user.user_metadata.full_name
          : "";

      setFullName(nameFromMetadata);

      const { error: insertError } = await supabase
        .from("profiles")
        .insert({
          id: user.id,
          full_name: nameFromMetadata,
          email: user.email ?? "",
        });

      if (insertError) {
        toast.error(insertError.message);
      }
    }

    const storedTheme = localStorage.getItem(
      "taskflow-theme"
    ) as ThemePreference | null;

    if (
      storedTheme === "dark" ||
      storedTheme === "light" ||
      storedTheme === "system"
    ) {
      setTheme(storedTheme);
    }

    const storedNotifications =
      localStorage.getItem(
        "taskflow-notifications"
      );

    if (storedNotifications) {
      try {
        const parsedNotifications =
          JSON.parse(storedNotifications);

        setNotifications((current) => ({
          ...current,
          ...parsedNotifications,
        }));
      } catch {
        localStorage.removeItem(
          "taskflow-notifications"
        );
      }
    }

    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSaveProfile = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!userId) {
      toast.error("User information is missing.");
      return;
    }

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    setSavingProfile(true);

    const { error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: userId,
          full_name: fullName.trim(),
          email,
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "id",
        }
      );

    if (error) {
      toast.error(error.message);
      setSavingProfile(false);
      return;
    }

    const { error: metadataError } =
      await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
        },
      });

    setSavingProfile(false);

    if (metadataError) {
      toast.error(metadataError.message);
      return;
    }

    toast.success("Profile updated successfully.");
  };

  const handleUpdatePassword = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (newPassword.length < 6) {
      toast.error(
        "Password must contain at least 6 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setUpdatingPassword(true);

    const { error } =
      await supabase.auth.updateUser({
        password: newPassword,
      });

    setUpdatingPassword(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setNewPassword("");
    setConfirmPassword("");

    toast.success("Password updated successfully.");
  };

  const applyTheme = (
    selectedTheme: ThemePreference
  ) => {
    setTheme(selectedTheme);

    localStorage.setItem(
      "taskflow-theme",
      selectedTheme
    );

    const root = document.documentElement;

    if (selectedTheme === "dark") {
      root.classList.add("dark");
    }

    if (selectedTheme === "light") {
      root.classList.remove("dark");
    }

    if (selectedTheme === "system") {
      const prefersDark =
        window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;

      root.classList.toggle("dark", prefersDark);
    }

    toast.success("Theme preference saved.");
  };

  const updateNotification = (
    key: keyof NotificationPreferences
  ) => {
    const updatedNotifications = {
      ...notifications,
      [key]: !notifications[key],
    };

    setNotifications(updatedNotifications);

    localStorage.setItem(
      "taskflow-notifications",
      JSON.stringify(updatedNotifications)
    );
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Logged out successfully.");
    router.push("/login");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1400px] space-y-6 px-4 pb-8 pt-4 sm:px-6">
        <div className="h-40 animate-pulse rounded-3xl bg-slate-900" />

        <div className="grid gap-6 xl:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-80 animate-pulse rounded-2xl bg-slate-900"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 pb-8 pt-4 sm:px-6">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/20 via-slate-900 to-purple-600/10 p-6 sm:p-8"
      >
        <p className="text-sm font-medium text-blue-400">
          Account settings
        </p>

        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Customize your TaskFlow experience.
        </h1>

        <p className="mt-3 max-w-2xl text-slate-400">
          Manage your profile, security, appearance and
          notification preferences.
        </p>
      </motion.section>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        {/* Profile */}

        <motion.section
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
              <UserRound size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Profile
              </h2>

              <p className="text-sm text-slate-400">
                Update your personal information.
              </p>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold">
              {fullName
                ? fullName.charAt(0).toUpperCase()
                : email.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold">
                {fullName || "TaskFlow User"}
              </p>

              <p className="truncate text-sm text-slate-400">
                {email}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveProfile}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="full-name"
                className="mb-2 block text-sm font-medium"
              >
                Full name
              </label>

              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(event) =>
                  setFullName(event.target.value)
                }
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 outline-none transition focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                disabled
                className="w-full cursor-not-allowed rounded-xl border border-slate-700 bg-slate-800 p-3 text-slate-400 opacity-70"
              />

              <p className="mt-2 text-xs text-slate-500">
                Your authentication email cannot be
                changed from this form.
              </p>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />

              {savingProfile
                ? "Saving..."
                : "Save Profile"}
            </button>
          </form>
        </motion.section>

        {/* Security */}

        <motion.section
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-500/10 p-3 text-purple-400">
              <KeyRound size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Security
              </h2>

              <p className="text-sm text-slate-400">
                Update your account password.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleUpdatePassword}
            className="space-y-4"
          >
            <div>
              <label
                htmlFor="new-password"
                className="mb-2 block text-sm font-medium"
              >
                New password
              </label>

              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                placeholder="Minimum 6 characters"
                autoComplete="new-password"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 outline-none transition focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="mb-2 block text-sm font-medium"
              >
                Confirm new password
              </label>

              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(
                    event.target.value
                  )
                }
                placeholder="Enter the password again"
                autoComplete="new-password"
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-3 outline-none transition focus:border-blue-500"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-400">
              Use a strong password containing letters,
              numbers and special characters.
            </div>

            <button
              type="submit"
              disabled={updatingPassword}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-4 py-3 font-semibold transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <KeyRound size={18} />

              {updatingPassword
                ? "Updating..."
                : "Update Password"}
            </button>
          </form>
        </motion.section>

        {/* Appearance */}

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
        >
          <div className="mb-6">
            <h2 className="text-xl font-bold">
              Appearance
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Select your preferred interface theme.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                value: "light" as const,
                label: "Light",
                icon: Sun,
              },
              {
                value: "dark" as const,
                label: "Dark",
                icon: Moon,
              },
              {
                value: "system" as const,
                label: "System",
                icon: Monitor,
              },
            ].map((option) => {
              const Icon = option.icon;
              const selected =
                theme === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    applyTheme(option.value)
                  }
                  className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border p-5 transition ${
                    selected
                      ? "border-blue-500 bg-blue-500/10 text-blue-400"
                      : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {selected && (
                    <span className="absolute right-3 top-3 rounded-full bg-blue-600 p-1 text-white">
                      <Check size={12} />
                    </span>
                  )}

                  <Icon size={24} />
                  <span className="text-sm font-medium">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            The application currently uses a dark-first
            design. We will add full light-theme styling
            during the final UI-polish stage.
          </p>
        </motion.section>

        {/* Notifications */}

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-yellow-500/10 p-3 text-yellow-400">
              <Bell size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                Notifications
              </h2>

              <p className="text-sm text-slate-400">
                Select the updates you want to receive.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <NotificationToggle
              title="Email notifications"
              description="Receive important account updates."
              enabled={
                notifications.emailNotifications
              }
              onChange={() =>
                updateNotification(
                  "emailNotifications"
                )
              }
            />

            <NotificationToggle
              title="Task reminders"
              description="Receive reminders for upcoming tasks."
              enabled={notifications.taskReminders}
              onChange={() =>
                updateNotification("taskReminders")
              }
            />

            <NotificationToggle
              title="Weekly productivity report"
              description="Receive a summary of your weekly progress."
              enabled={notifications.weeklyReport}
              onChange={() =>
                updateNotification("weeklyReport")
              }
            />
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Preferences are currently saved in your
            browser. Email delivery will be connected
            later.
          </p>
        </motion.section>
      </div>

      {/* Danger zone */}

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-red-500/30 bg-red-500/5 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-red-500/10 p-3 text-red-400">
              <ShieldAlert size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-red-400">
                Danger Zone
              </h2>

              <p className="mt-1 max-w-2xl text-sm text-slate-400">
                Sign out of this browser or permanently
                delete your account. Account deletion
                requires a secure server-side function,
                which we will add before deployment.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 font-medium transition hover:bg-slate-700"
            >
              <LogOut size={18} />
              Sign Out
            </button>

            <button
              type="button"
              disabled
              title="Server-side account deletion will be added later"
              className="cursor-not-allowed rounded-xl bg-red-600 px-5 py-3 font-medium opacity-50"
            >
              Delete Account
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
}

type NotificationToggleProps = {
  title: string;
  description: string;
  enabled: boolean;
  onChange: () => void;
};

function NotificationToggle({
  title,
  description,
  enabled,
  onChange,
}: NotificationToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
      <div>
        <p className="font-medium">{title}</p>

        <p className="mt-1 text-sm text-slate-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onChange}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          enabled ? "bg-blue-600" : "bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
            enabled ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}