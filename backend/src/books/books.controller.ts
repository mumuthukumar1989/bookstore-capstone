import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BooksService } from './books.service';
import { BookQueryDto } from './dto/book-query.dto';

@ApiTags('Books & Catalogue')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  @ApiOperation({ summary: 'Search and filter book catalogue with pagination and delivery estimates' })
  @ApiResponse({ status: 200, description: 'Paginated catalogue results' })
  async findAll(@Query() query: BookQueryDto) {
    return this.booksService.findAll(query);
  }

  @Get('featured')
  @ApiOperation({ summary: 'Get curated featured books' })
  @ApiResponse({ status: 200, description: 'List of featured books' })
  async getFeatured() {
    return this.booksService.getFeatured();
  }

  @Get('bestsellers')
  @ApiOperation({ summary: 'Get best-selling books' })
  @ApiResponse({ status: 200, description: 'List of bestseller books' })
  async getBestsellers() {
    return this.booksService.getBestsellers();
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get currently trending books' })
  @ApiResponse({ status: 200, description: 'List of trending books' })
  async getTrending() {
    return this.booksService.getTrending();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get detailed information for a specific book with reviews and tentative delivery date' })
  @ApiResponse({ status: 200, description: 'Book details' })
  @ApiResponse({ status: 404, description: 'Book not found' })
  async findById(@Param('id') id: string) {
    return this.booksService.findById(id);
  }

  @Get(':id/related')
  @ApiOperation({ summary: 'Get related products/books for recommendation' })
  @ApiResponse({ status: 200, description: 'Related books list' })
  async findRelated(@Param('id') id: string) {
    return this.booksService.findRelated(id);
  }
}
