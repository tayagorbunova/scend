import { HttpException } from "@nestjs/common";

export class ApiException extends HttpException {
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message, status);
    this.code = code;
  }
}
