/** A user as it is stored. The API shows it as a `UserResponse`, its public contract. */
export interface User {
  readonly email: string;
  readonly name: string;
}
