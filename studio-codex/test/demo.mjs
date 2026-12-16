import {join} from 'node:path'
import {build,root} from '../tools/export.mjs'
export const spec = {research:{zip:'fixture.zip',sha256:'21b49c65e45aea7edecbce80672faa631f87679f0103f6e0766cc40138b930e3'}}
export const demo = ()=>build([spec],join(root,'test'))

