import { Test } from "@nestjs/testing";
import { AuthService } from "./auth.service";
import { UsersService } from "./users.service";
import { User } from "./user.entity";

describe('AuthService', () => {

  let service: AuthService;
  let fakeUsersService: Partial<UsersService>;

  beforeEach(async () => {
    // create a fake copy of the users service
    const users: User[] = [];
    fakeUsersService = {
      find: (email: string) => {
        const filterdUsers = users.filter(user => user.email === email);
        return Promise.resolve(filterdUsers);
      },
      create: (email: string, password: string) => {
        const user = { id: Math.floor(Math.random() * 9999), email, password } as User;
        users.push(user);
        return Promise.resolve(user)
      }

    }

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: fakeUsersService,
        }
      ]
    }).compile();

    service = module.get(AuthService);
  })


  it('can create an instance of auth service', async () => {
    expect(service).toBeDefined();
    expect(service).toBeInstanceOf(AuthService);
  });

  it('create a new user with a salted and hash password', async () => {
    const user = await service.signup('example@gmail.com', '1234');
    expect(user.password).not.toEqual('1234');
    const [salted, hash] = user.password.split('.');
    expect(salted).toBeDefined();
    expect(hash).toBeDefined();
  })

  it('throws an error if user signs up with email that is in use', async () => {
    // fakeUsersService.find = () => Promise.resolve([{ id: 1, email: 'example@gmail.com', password: '1234' } as User]);
    await service.signup('example@gmail.com', '1234');
    await expect(service.signup('example@gmail.com', '1234')).rejects.toThrow('Email in use');
  })

  it('throws an error if user is not exist in db by email to sign in', async () => {
    await expect(service.signin('example@gmail.com', '1234')).rejects.toThrow('User not found');
  })

  it('throws an error if credential is not valid to sign in', async () => {
    // fakeUsersService.find = () => Promise.resolve([{
    //   id: 1,
    //   email: 'example@gmail.com',
    //   password: '123456'
    // } as User]);
    await service.signup('example@gmail.com', '12345');
    await expect(service.signin('example@gmail.com', '1234')).rejects.toThrow('Invalid credential');
  })

  it('Get user if sign-in is success', async () => {
    const newUser = await service.signup('example@gmail.com', '123456');
    const user = await service.signin('example@gmail.com', '123456');
    expect(user).toBeDefined();
    expect(user).toEqual(newUser);
  })


})