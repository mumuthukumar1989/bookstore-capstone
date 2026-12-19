import { Controller, Get, Param } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PublishersService } from './publishers.service';

@ApiTags('Publishers (Brands)')
@Controller('publishers')
export class PublishersController {
  constructor(private readonly publishersService: PublishersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all publishers/brands with book counts' })
  @ApiResponse({ status: 200, description: 'List of publishers' })
  async findAll() {
    return this.publishersService.findAll();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get publisher/brand details by slug' })
  @ApiResponse({ status: 200, description: 'Publisher details' })
  @ApiResponse({ status: 404, description: 'Publisher not found' })
  async findBySlug(@Param('slug') slug: string) {
    return this.publishersService.findBySlug(slug);
  }
}
