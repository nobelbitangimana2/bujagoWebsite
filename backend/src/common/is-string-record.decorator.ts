import {
  registerDecorator,
  type ValidationOptions,
} from 'class-validator';

export function IsStringRecord(
  validationOptions?: ValidationOptions,
): PropertyDecorator {
  return (target, propertyKey) => {
    registerDecorator({
      name: 'isStringRecord',
      target: target.constructor,
      propertyName: String(propertyKey),
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return (
            typeof value === 'object' &&
            value !== null &&
            !Array.isArray(value) &&
            Object.values(value).every(
              (recordValue) => typeof recordValue === 'string',
            )
          );
        },
      },
    });
  };
}
