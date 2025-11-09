import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CredentialsService } from './credentials.service';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { VerifyCredentialDto } from './dto/verify-credential.dto';

@Controller('credentials')
export class CredentialsController {
  constructor(private readonly credentialsService: CredentialsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createCredentialDto: CreateCredentialDto) {
    return this.credentialsService.issue(createCredentialDto);
  }

  @Get()
  async findAll() {
    return this.credentialsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.credentialsService.findOne(id);
  }

  @Post('verify')
  @HttpCode(HttpStatus.OK)
  async verify(@Body() verifyCredentialDto: VerifyCredentialDto) {
    return this.credentialsService.verify(verifyCredentialDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    await this.credentialsService.remove(id);
  }
}


