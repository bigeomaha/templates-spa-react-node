export class AppError extends Error {
  public readonly status_code: number;
  public readonly code: string;
  public readonly is_retryable: boolean;

  public constructor(
    message: string,
    status_code: number,
    code: string,
    is_retryable: boolean = false,
  ) {
    super(message);
    this.name = "AppError";
    this.status_code = status_code;
    this.code = code;
    this.is_retryable = is_retryable;
  }
}
