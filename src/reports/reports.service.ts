import { Injectable, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Report } from './report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/user.entity';
import { GetEstimateDto } from './dto/get-estimate.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private repo: Repository<Report>
  ) { }

  async create(body: CreateReportDto, user: User) {
    const report = this.repo.create(body);
    report.user = user;
    return await this.repo.save(report);
  }

  async changeApproval(id: number, approved: boolean) {
    const report = await this.repo.findOneBy({ id });
    if (!report) {
      throw new NotFoundException('Report not found.');
    }
    report.approved = approved;
    return await this.repo.save(report);
  }

  async getEstimate(body: GetEstimateDto) {
    return this.repo.createQueryBuilder()
      .select('AVG(price)', 'price')
      .where('make = :make', { make: body.make })
      .andWhere('model = :model', { model: body.model })
      .andWhere('lng - :lng BETWEEN -5 AND 5', { lng: body.lng })
      .andWhere('lat - :lat BETWEEN -5 AND 5', { lat: body.lat })
      .andWhere('year - :year BETWEEN -3 AND 3', { year: body.year })
      .andWhere('approved IS TRUE')
      .orderBy('ABS(mileage -:mileage)', 'DESC')
      .setParameters({ mileage: body.mileage })
      .limit(3)
      .getRawOne();
  }
}
