import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Delivery Addresses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all saved delivery addresses for current customer' })
  @ApiResponse({ status: 200, description: 'List of addresses' })
  async findAll(@CurrentUser('id') userId: string) {
    return this.addressesService.findAllForUser(userId);
  }

  @Post()
  @ApiOperation({ summary: 'Add a new delivery address' })
  @ApiResponse({ status: 201, description: 'Address created successfully' })
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateAddressDto) {
    return this.addressesService.create(userId, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single address details' })
  @ApiResponse({ status: 200, description: 'Address details' })
  @ApiResponse({ status: 404, description: 'Address not found' })
  async findOne(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.addressesService.findOne(userId, id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update address information' })
  @ApiResponse({ status: 200, description: 'Address updated successfully' })
  async update(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressesService.update(userId, id, dto);
  }

  @Patch(':id/default')
  @ApiOperation({ summary: 'Set address as the default delivery address' })
  @ApiResponse({ status: 200, description: 'Address set as default' })
  async setDefault(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.addressesService.setDefault(userId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete delivery address' })
  @ApiResponse({ status: 200, description: 'Address deleted successfully' })
  async remove(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.addressesService.remove(userId, id);
  }
}
