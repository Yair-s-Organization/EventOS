import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { memoryStorage } from 'multer';

/**
 * Crea la configuración de Multer (recepción + validación).
 * El archivo queda en memoria (file.buffer) y el StorageService lo sube.
 */
export function crearUploadOptions(
  tiposPermitidos: string[],
  maxMB: number,
  mensajeTipoNoPermitido?: string,
): MulterOptions {
  return {
    storage: memoryStorage(),
    limits: {
      fileSize: maxMB * 1024 * 1024, // si se excede responde 413
      fieldSize: 10 * 1024, // máximo 10 KB por campo de texto en multipart/form-data (anti-DoS)
      fields: 25,
    },
    fileFilter: (_req, file, cb) => {
      if (!tiposPermitidos.includes(file.mimetype)) {
        return cb(
          new BadRequestException(
            mensajeTipoNoPermitido ??
              `Tipo de archivo no permitido. Permitidos: ${tiposPermitidos.join(', ')}`,
          ),
          false,
        );
      }
      cb(null, true);
    },
  };
}

// Dominios externos permitidos cuando el póster se envía como URL en texto
export const HOSTS_POSTER_EXTERNO_PERMITIDOS = [
  'placehold.co',
  'images.unsplash.com',
];

// Configuraciones listas para usar con FileInterceptor
export const posterOptions = crearUploadOptions(
  ['image/jpeg', 'image/png', 'image/webp'],
  5,
);

export const documentoOptions = crearUploadOptions(
  ['application/pdf', 'image/jpeg', 'image/png'],
  5,
);

export const documentoVerificacionOptions = crearUploadOptions(
  ['application/pdf', 'image/jpeg', 'image/png'],
  5,
  'Solo se admiten documentos en formato PDF o imágenes JPG, JPEG o PNG.',
);

/** Verifica por magic bytes que el buffer corresponda a un archivo PDF (%PDF-). */
export function esPdfValido(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) {
    return false;
  }
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

/** Verifica por magic bytes que el buffer corresponda a PDF, JPEG o PNG. */
export function esDocumentoVerificacionValido(
  buffer: Buffer,
  mimetype?: string,
): boolean {
  if (!buffer || buffer.length < 4) {
    return false;
  }

  if (esPdfValido(buffer)) {
    return !mimetype || mimetype === 'application/pdf';
  }

  const esJpeg =
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;
  if (esJpeg) {
    return !mimetype || mimetype === 'image/jpeg';
  }

  const esPng =
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  if (esPng) {
    return !mimetype || mimetype === 'image/png';
  }

  return false;
}
