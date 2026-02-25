import { ResourceModel } from '../resource-model';

@ResourceModel
export class File {
    originalName!: string;
    filename!: string;
    mimeType!: string;
    path!: string;
    size!: number;
}
