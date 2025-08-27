import { NestInterceptor, ExecutionContext, CallHandler, UseInterceptors } from "@nestjs/common";
import { plainToInstance } from "class-transformer";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

interface ClassConstructor {
  new(...args: any[]): {}
}

export function Serialize(dto: ClassConstructor) {
  return UseInterceptors(new SerializeInterceptor(dto));
}


class SerializeInterceptor implements NestInterceptor {

  constructor(private dto: any) { }

  intercept(context: ExecutionContext, next: CallHandler<any>): Observable<any> | Promise<Observable<any>> {
    // console.log('I am running before the handler', context);
    return next.handle().pipe(
      map((data: any) => {
        // console.log('I am running before reponse is sent out,', data);
        return plainToInstance(this.dto, data, {
          excludeExtraneousValues: true
        });
      })
    )
  }

}


