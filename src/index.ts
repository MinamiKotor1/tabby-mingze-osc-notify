import { NgModule } from '@angular/core'
import { ConfigProvider } from 'tabby-core'
import { TerminalDecorator } from 'tabby-terminal'

import OscNotifyDecorator from './osc-notify-decorator'
import { OscNotifyConfigProvider } from './config'

@NgModule({
    providers: [
        { provide: TerminalDecorator, useClass: OscNotifyDecorator, multi: true },
        { provide: ConfigProvider, useClass: OscNotifyConfigProvider, multi: true },
    ],
})
export default class MingzeOscNotifyModule {}
