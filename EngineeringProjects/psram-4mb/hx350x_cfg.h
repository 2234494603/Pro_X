/******************** (C) COPYRIGHT 2023 HX ************************
* File Name          :
* Author             : 
* Version            : v1
* Date               : 08/24/2023
* Description        : 
***************************************************************************/
#ifndef  hx350x_CFG_H
   #define  hx350x_CFG_H
 
#include <stdio.h>  // c-std lib
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>

#ifndef __ASSEMBLER__
    #include "riscv_header.h"
    #include "core_rv32.h"
    #include "typedef.h"
#endif

#include "../boot/inc/spi_boot_cfg.h"








#include "hx350x_psram.h"
#include "hx350x_misc.h"
#include "hx350x_sys.h"
#include "hx350x_int.h"
#include "hx350x_dma.h"
#include "hx350x_wdt.h"
#include "hx350x_gpio.h"
#include "hx350x_uart.h"
#include "hx350x_dmauart.h"
#include "hx350x_timer.h"
#include "hx350x_tminf.h"
#include "hx350x_spi0.h"
#include "hx350x_spi1.h"
#include "hx350x_rtc.h"
#include "hx350x_md.h"
#include "hx350x_iic0.h"
#include "hx350x_iic1.h"
#include "hx350x_dac.h"
#include "hx350x_saradc.h"
#include "hx350x_sd0.h"
#include "hx350x_sd1.h"
#include "hx350x_auadc.h"
#include "hx350x_csi.h"
#include "hx350x_mipi.h"
#include "hx350x_mjp.h"
#include "hx350x_isp.h"
#include "hx350x_usb_sfr.h"
#include "hx350x_usb.h"
#include "hx350x_inrotate.h"
#include "hx350x_lcd.h"
#include "hx350x_lcdWin.h"
#include "hx350x_lcdrotate.h"
#include "hx350x_lcdUi.h"
#include "hx350x_lcdUiLzo.h"
#include "hx350x_emi.h"
#include "hx350x_pmu.h"
#include "hx350x_gdma.h"
#include "hx350x_tlv.h"
#include "../xos/xos.h"




/*******************************************************************
**Define  MCU LAYER BOARD CFG TAB
********************************************************************/
/*******************************************************************
**Define  MCU LAYER CFG 
********************************************************************/
#define  CFG_DCACHE_EN       1
#define  CFG_ICACHE_EN       1


#define  CFG_WDT_EN          1   // watch dog
#define  CFG_MCU_DBG_EN      0



#define  RUN_SPIF

//--------------------------------------basic function define--------------------------------
#define __FP__(f)               if(f){(*f)();}


extern void uart_Printf(const char *pszStr, ...);
#if CFG_MCU_DBG_EN
#define debg(...)   uart_Printf(__VA_ARGS__)
#define debg_reg(x)	uart_Printf(#x"=%X\n",x)
#else
#define debg(...) 
#define debg_reg(...)	
#endif

#define t_mem_set(adr,val)     (uint32_t)(adr), val
#define t_bic_orr(adr,bic,orr) ((uint32_t)(adr))+1, bic, orr
#define t_end				   (uint32_t)0

#define BOOT_TEXT_KEPT_SECTION	        SECTION(".boot_kepttext")
#define BOOT_DATA_KEPT_SECTION	        ALIGNED(4) SECTION(".boot_keptdata")
#define BOOT_CODE_KEPT_SECTION	        ALIGNED(4) SECTION(".boot_keptcode")
//OVER WRITE WITH SRAM DATA
#define BOOT_TEXT_SECTION		        SECTION(".boot_text")
#define BOOT_DATA_SECTION		        ALIGNED(4) SECTION(".boot_data")


#define USB11FIFO_SECTION		        ALIGNED(4) SECTION(".sram_usb11fifo") 
#define USB20FIFO_SECTION		        ALIGNED(4) SECTION(".uram_usb20fifo") 
#define SRAM_DATA_SECTION			    ALIGNED(4) SECTION(".sram_comm") 
#define URAM_DATA_SECTION			    ALIGNED(4) SECTION(".uram_comm")  



#define PSRAM_TEXT_SECTION		        SECTION(".psram_text")
#define PSRAM_CODE_SECTION		        ALIGNED(4) SECTION(".psram_code")
#define PSRAM_DATA_SECTION		        ALIGNED(4) SECTION(".psram_data")
#define PSRAM_SECTION			        ALIGNED(4) SECTION("._psram_buf_")

#define LRAM_DATA_SECTION               ALIGNED(4) SECTION(".linebuf")


/*mp3*/
#define MP3TEXT_SECTION			        SECTION(".mp3_text")
#define MP3CODE_SECTION			        ALIGNED(4) SECTION(".mp3_code")
#define MP3DATA_SECTION			        ALIGNED(4) SECTION(".mp3_data")
/*nes*/
#define NES_COM_TEXT_SECTION	        SECTION(".nes_com_text")
#define NESCODE_SECTION			        ALIGNED(4) SECTION(".nes_code")
#define NESDATA_SECTION			        ALIGNED(4) SECTION(".nes_data")
#define NESDATAINIT_SECTION			    ALIGNED(4) SECTION(".nes_data_init")

#define __sprset(spr,n)                 spr |= BIT(n)//mtspr(spr,mfspr(spr) | (1 << n))
#define __sprclr(spr,n)                 spr &= ~BIT(n)//mtspr(spr,mfspr(spr) & ~(1 << n))



#define init_poweron_clk() do { SFR_CLK_CON2 |= BIT(0); SFR_CLK_CON0 &= ~(BIT(0)|BIT(1)); } while (0) //rc2M

#define __LGIE_DIS__()              __disable_irq()
#define __LGIE_EN__()               __enable_irq()
#define __HGIE_DIS__()              __disable_irq()
#define __HGIE_EN__()               __enable_irq()
#define __intvct_mask()             
#define __intvct_sram()   
#define __intvct_adr__(x)          



#define CPU_IBUS_ADDR_FLAG              0x00000000
#define CPU_DBUS_ADDR_FLAG              0x40000000
#define CPU_NOCACHE_ADDR_FLAG           0x20000000
#define CPU_RESERVE_ADDR_FLAG           0x10000000

#define CPU_WR_ADDR_MASK                CPU_DBUS_ADDR_FLAG
#define CPU_WR_ADDRH_MASK               CPU_DBUS_ADDR_FLAG




#define mfspr(spr)           (spr)
#define mtspr(spr,val)       do{spr = val;}while(0)


#ifndef __ASSEMBLER__
extern u32 _flash_base, _psram_base, _uram_base;
extern u32 _psram_remian_addr, __psram_remain_size;
extern u32 __bss_start, __bss_end;
extern u32 __sram_start, __sram_remian_addr, __sram_remain_size;
extern u32 __uram_remian_addr, __uram_remain_size;
extern u32 __lram_remian_addr, __lram_remain_size;

extern u32 _res_sensor_header_item_start, _res_sensor_header_item_end;
extern u32 _sensor_resource_start_addr, _res_sensor_header_len;
extern u32 _res_save_start_addr, _res_save_len;

extern u32 __mp3_text_start, __mp3_text_len, __mp3_text_addr;
extern u32 __mp3_code_start, __mp3_code_len, __mp3_code_addr;
extern u32 __nes_text_start, __nes_text_len, __nes_text_addr;
extern u32 __nes_code_start, __nes_code_len, __nes_code_addr;
extern u32 __nes_data_start, __nes_data_end;
#endif





#endif

