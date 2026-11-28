
import { describe, it, expect } from "vitest";
import { studentRecords } from "../src/lib/demo-data";

// Check whether a user owns the requested student record
function getAuthorizedStudent(userId: string, recordId: string) {
  return studentRecords.find(
    (record) => record.id === recordId && record.ownerId === userId
  );
}

describe("BOLA / IDOR Prevention", () => {
  it("allows a user to access their own record", () => {
    const result = getAuthorizedStudent("user-a", "101");
    expect(result?.name).toBe("Komal");
  });

  it("blocks a user from accessing another user's record", () => {
    const result = getAuthorizedStudent("user-a", "102");
    expect(result).toBeUndefined();
  });

  it("allows the second user to access their own record", () => {
    const result = getAuthorizedStudent("user-b", "102");
    expect(result?.name).toBe("Rahul");
  });

  it("blocks the second user from accessing the first user's record", () => {
    const result = getAuthorizedStudent("user-b", "101");
    expect(result).toBeUndefined();
  });

  it("blocks access to a record that does not exist", () => {
    const result = getAuthorizedStudent("user-a", "999");
    expect(result).toBeUndefined();
  });
});
