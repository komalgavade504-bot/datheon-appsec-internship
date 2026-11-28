
export interface DemoUser {
  id: string;
  email: string;
  passwordHash: string;
}

export interface StudentRecord {
  id: string;
  ownerId: string;
  name: string;
  course: string;
  email: string;
}

// Demo users – fictional accounts only
export const demoUsers: DemoUser[] = [
  {
    id: "user-a",
    email: "komal@example.test",
    passwordHash: Buffer.from(
      process.env.DEMO_USER_A_PASSWORD_HASH || "",
      "base64"
    ).toString("utf8"),
  },
  {
    id: "user-b",
    email: "rahul@example.test",
    passwordHash: Buffer.from(
      process.env.DEMO_USER_B_PASSWORD_HASH || "",
      "base64"
    ).toString("utf8"),
  },
];

// Fictional student records
export const studentRecords: StudentRecord[] = [
  {
    id: "101",
    ownerId: "user-a",
    name: "Komal",
    course: "Cyber Security",
    email: "komal@example.test",
  },
  {
    id: "102",
    ownerId: "user-b",
    name: "Rahul",
    course: "Computer Science",
    email: "rahul@example.test",
  },
];
